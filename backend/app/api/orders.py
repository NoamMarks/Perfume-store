import logging
from io import BytesIO

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin
from app.core.database import get_db
from app.crud import order as crud_order
from app.crud.order import InsufficientStockError
from app.models.order import Order, OrderStatus
from app.models.user import User
from app.schemas.order import (
    CaptureResponse,
    CheckoutRequest,
    CheckoutResponse,
    OrderPage,
    OrderRead,
    OrderStatusLiteral,
    OrderStatusUpdate,
)
from app.services import paypal
from app.services import pdf as pdf_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/orders", tags=["orders"])


# ---------- Public: checkout + capture ----------


@router.post("/checkout", response_model=CheckoutResponse)
def checkout(
    payload: CheckoutRequest,
    db: Session = Depends(get_db),
) -> CheckoutResponse:
    """Validate cart, compute total from DB prices, create pending Order +
    PayPal Order. Returns the URL the client should redirect the user to."""

    try:
        order = crud_order.create_pending_order(db, payload.items)
    except InsufficientStockError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail={
                "error": "insufficient_stock",
                "product_id": exc.product_id,
                "requested": exc.requested,
                "available": exc.available,
            },
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    try:
        paypal_response = paypal.create_order(
            amount=order.total_amount,
            reference_id=str(order.id),
            return_url=str(payload.return_url),
            cancel_url=str(payload.cancel_url),
        )
        approval_url = paypal.extract_approval_url(paypal_response)
    except paypal.PayPalError as exc:
        # Roll back our pending order — PayPal couldn't accept it.
        db.delete(order)
        db.commit()
        logger.exception("PayPal create_order failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Payment provider rejected the order.",
        ) from exc

    crud_order.attach_paypal_order_id(db, order, paypal_response["id"])

    return CheckoutResponse(
        order_id=order.id,
        paypal_order_id=paypal_response["id"],
        approval_url=approval_url,
        total_amount=order.total_amount,
    )


@router.post("/{order_id}/capture", response_model=CaptureResponse)
def capture(order_id: int, db: Session = Depends(get_db)) -> CaptureResponse:
    """Capture funds for an approved PayPal order, then atomically deduct
    stock and mark the local order as paid. Idempotent."""

    order = crud_order.get_order(db, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    if order.paypal_transaction_id is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Order has no PayPal session — call /checkout first.",
        )
    if order.status == OrderStatus.PAID:
        return CaptureResponse(order_id=order.id, status=order.status)

    try:
        paypal.capture_order(order.paypal_transaction_id)
    except paypal.PayPalError as exc:
        logger.exception("PayPal capture failed for order %s", order.id)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Payment provider could not capture the order.",
        ) from exc

    try:
        crud_order.mark_order_paid_and_deduct_stock(db, order)
    except InsufficientStockError:
        # Funds captured but inventory ran out between checkout and capture.
        # Surface to admin via order status (still pending) + log loudly.
        logger.error(
            "FUNDS CAPTURED but stock depleted — order %s requires manual fulfillment.",
            order.id,
        )
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Payment received but stock has been depleted since checkout. "
                "Please contact support — your order will be refunded or fulfilled manually."
            ),
        )

    return CaptureResponse(order_id=order.id, status=order.status)


# ---------- Admin ----------


@router.get("", response_model=OrderPage)
def list_orders(
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    status_filter: OrderStatusLiteral | None = Query(None, alias="status"),
) -> OrderPage:
    items, total = crud_order.list_orders(
        db, skip=offset, limit=limit, status=status_filter
    )
    return OrderPage(items=items, total=total, limit=limit, offset=offset)


@router.get("/{order_id}", response_model=OrderRead)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin),
) -> Order:
    order = crud_order.get_order(db, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return order


@router.put("/{order_id}/status", response_model=OrderRead)
def update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin),
) -> Order:
    order = crud_order.get_order(db, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return crud_order.update_order_status(db, order, payload.status)


@router.get("/{order_id}/invoice")
def download_invoice(
    order_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(get_current_admin),
) -> StreamingResponse:
    """Generate and stream a PDF invoice for the order. Admin-only."""

    order = crud_order.get_order(db, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")

    pdf_bytes = pdf_service.build_invoice_pdf(order)

    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="invoice-{order.id}.pdf"',
            "Content-Length": str(len(pdf_bytes)),
        },
    )
