from collections.abc import Iterable

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.order import Order, OrderItem, OrderStatus
from app.models.product import Product
from app.schemas.order import CartItemIn


class InsufficientStockError(Exception):
    """Raised when an item's stock is below the requested quantity."""

    def __init__(self, product_id: int, requested: int, available: int) -> None:
        super().__init__(
            f"Insufficient stock for product {product_id}: "
            f"requested {requested}, available {available}"
        )
        self.product_id = product_id
        self.requested = requested
        self.available = available


def _resolve_cart(
    db: Session, items: Iterable[CartItemIn]
) -> tuple[list[tuple[Product, int]], float]:
    """Look up products by id, validate stock, return [(product, qty), ...] + total.

    Server-trusted pricing: total is computed from DB prices, never from the client.
    """

    items_list = list(items)
    if not items_list:
        raise ValueError("Cart cannot be empty")

    # Fold duplicate product_ids into single quantities.
    qty_by_id: dict[int, int] = {}
    for it in items_list:
        qty_by_id[it.product_id] = qty_by_id.get(it.product_id, 0) + it.quantity

    products = db.execute(
        select(Product).where(Product.id.in_(qty_by_id.keys()))
    ).scalars().all()

    if len(products) != len(qty_by_id):
        found_ids = {p.id for p in products}
        missing = sorted(set(qty_by_id) - found_ids)
        raise ValueError(f"Unknown product id(s): {missing}")

    resolved: list[tuple[Product, int]] = []
    total = 0.0
    for product in products:
        qty = qty_by_id[product.id]
        if product.stock_quantity < qty:
            raise InsufficientStockError(product.id, qty, product.stock_quantity)
        resolved.append((product, qty))
        total += product.price * qty
    return resolved, round(total, 2)


def create_pending_order(db: Session, items: Iterable[CartItemIn]) -> Order:
    """Validate the cart, compute the total from DB prices, persist a
    pending_payment Order with snapshotted line-item prices.

    Stock is NOT deducted here — only at payment confirmation.
    Raises ValueError or InsufficientStockError on bad input.
    """

    resolved, total = _resolve_cart(db, items)

    order = Order(
        user_id=None,
        total_amount=total,
        status=OrderStatus.PENDING_PAYMENT,
    )
    db.add(order)
    db.flush()  # populate order.id without committing

    for product, qty in resolved:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantity=qty,
                price_at_time_of_purchase=product.price,
            )
        )

    db.commit()
    db.refresh(order)
    return order


def get_order(db: Session, order_id: int) -> Order | None:
    return db.get(Order, order_id)


def list_orders(
    db: Session,
    *,
    skip: int = 0,
    limit: int = 20,
    status: str | None = None,
) -> tuple[list[Order], int]:
    filters = []
    if status is not None:
        filters.append(Order.status == status)

    items_stmt = select(Order)
    count_stmt = select(func.count()).select_from(Order)
    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    total = db.execute(count_stmt).scalar_one()
    items = (
        db.execute(items_stmt.order_by(Order.created_at.desc()).offset(skip).limit(limit))
        .scalars()
        .all()
    )
    return list(items), total


def update_order_status(db: Session, order: Order, new_status: str) -> Order:
    order.status = new_status
    db.commit()
    db.refresh(order)
    return order


def attach_paypal_order_id(db: Session, order: Order, paypal_order_id: str) -> Order:
    """Store PayPal's order id on our row so the webhook can match it back."""
    order.paypal_transaction_id = paypal_order_id
    db.commit()
    db.refresh(order)
    return order


def get_order_by_paypal_id(db: Session, paypal_order_id: str) -> Order | None:
    stmt = select(Order).where(Order.paypal_transaction_id == paypal_order_id)
    return db.execute(stmt).scalar_one_or_none()


def mark_order_paid_and_deduct_stock(db: Session, order: Order) -> Order:
    """Atomically: deduct stock for every line item AND flip status to paid.

    Idempotent — if the order is already paid, returns immediately.

    Race-safe: each line uses `UPDATE ... WHERE stock_quantity >= qty`, so two
    concurrent webhook deliveries cannot oversell. The whole operation runs in
    a single transaction; any insufficient line aborts the transaction and
    raises InsufficientStockError.
    """

    if order.status == OrderStatus.PAID:
        return order

    try:
        for item in order.items:
            result = db.execute(
                update(Product)
                .where(Product.id == item.product_id)
                .where(Product.stock_quantity >= item.quantity)
                .values(stock_quantity=Product.stock_quantity - item.quantity)
            )
            if result.rowcount == 0:
                # Read current stock to give a useful error.
                current = db.execute(
                    select(Product.stock_quantity).where(Product.id == item.product_id)
                ).scalar_one_or_none() or 0
                raise InsufficientStockError(item.product_id, item.quantity, current)

        order.status = OrderStatus.PAID
        db.commit()
        db.refresh(order)
        return order
    except Exception:
        db.rollback()
        raise
