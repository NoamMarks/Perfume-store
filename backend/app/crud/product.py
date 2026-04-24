from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def get_product(db: Session, product_id: int) -> Product | None:
    return db.get(Product, product_id)


def list_products(
    db: Session,
    *,
    skip: int = 0,
    limit: int = 20,
    brand: str | None = None,
    concentration: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    search: str | None = None,
) -> tuple[list[Product], int]:
    """Return (items, total_count) for the filtered product set."""

    filters = []
    if brand is not None:
        filters.append(Product.brand == brand)
    if concentration is not None:
        filters.append(Product.concentration == concentration)
    if min_price is not None:
        filters.append(Product.price >= min_price)
    if max_price is not None:
        filters.append(Product.price <= max_price)
    if search:
        # Postgres LIKE is case-sensitive; use ILIKE for case-insensitive match.
        # Escape the user's wildcard chars so they can't broaden the search.
        token = (
            search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        )
        like = f"%{token}%"
        filters.append(
            or_(
                Product.name.ilike(like, escape="\\"),
                Product.description.ilike(like, escape="\\"),
            )
        )

    items_stmt = select(Product)
    count_stmt = select(func.count()).select_from(Product)
    if filters:
        items_stmt = items_stmt.where(*filters)
        count_stmt = count_stmt.where(*filters)

    total = db.execute(count_stmt).scalar_one()
    items = (
        db.execute(items_stmt.order_by(Product.id).offset(skip).limit(limit))
        .scalars()
        .all()
    )
    return list(items), total


def create_product(db: Session, data: ProductCreate) -> Product:
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update_product(db: Session, product: Product, data: ProductUpdate) -> Product:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


def delete_product(db: Session, product: Product) -> None:
    """Delete the product. Lets IntegrityError bubble up if the FK from
    order_items prevents deletion — the API layer turns that into a 409
    Conflict."""
    db.delete(product)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
