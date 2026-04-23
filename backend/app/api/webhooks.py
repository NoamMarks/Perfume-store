import json
import logging

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.crud import order as crud_order
from app.crud.order import InsufficientStockError
from app.services import email as email_service
from app.services import paypal

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/webhooks", tags=["webhooks"])


@router.post("/paypal")
async def paypal_webhook(
    request: Request,
    db: Session = Depends(get_db),
) -> Response:
    """Receive payment events from PayPal.

    Verifies the signature, then on PAYMENT.CAPTURE.COMPLETED runs the same
    atomic mark-paid-and-deduct path as /api/orders/{id}/capture. Idempotent —
    if the order is already paid, this is a no-op.

    Returns 200 even on most logical errors (unknown order, unhandled event)
    so PayPal does not retry forever; only transient infrastructure failures
    bubble up as 5xx to trigger PayPal's retry behavior.
    """

    raw_body = await request.body()

    # ---------- 1. Verify signature ----------
    if settings.PAYPAL_WEBHOOK_VERIFY:
        verified = paypal.verify_webhook_signature(dict(request.headers), raw_body)
        if not verified:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Webhook signature verification failed.",
            )
    else:
        logger.warning(
            "PAYPAL_WEBHOOK_VERIFY=False — accepting unverified webhook. "
            "This setting is unsafe for production."
        )

    # ---------- 2. Parse event ----------
    try:
        event = json.loads(raw_body)
    except json.JSONDecodeError:
        # Verified caller still sent malformed JSON — accept silently to avoid retries.
        logger.warning("PayPal webhook body is not valid JSON.")
        return Response(status_code=status.HTTP_200_OK)

    event_type = event.get("event_type")
    logger.info("PayPal webhook received: %s", event_type)

    # ---------- 3. Dispatch ----------
    if event_type == "PAYMENT.CAPTURE.COMPLETED":
        _handle_capture_completed(db, event)
    else:
        # Not an event we act on — ack and move on.
        logger.info("Ignoring unhandled PayPal event: %s", event_type)

    return Response(status_code=status.HTTP_200_OK)


def _handle_capture_completed(db: Session, event: dict) -> None:
    resource = event.get("resource") or {}
    paypal_order_id = (
        resource.get("supplementary_data", {})
        .get("related_ids", {})
        .get("order_id")
    )
    if not paypal_order_id:
        logger.error(
            "PAYMENT.CAPTURE.COMPLETED with no related order_id; resource=%s",
            resource,
        )
        return

    order = crud_order.get_order_by_paypal_id(db, paypal_order_id)
    if order is None:
        logger.error(
            "PayPal capture for unknown order — paypal_order_id=%s",
            paypal_order_id,
        )
        return

    try:
        crud_order.mark_order_paid_and_deduct_stock(db, order)
    except InsufficientStockError as exc:
        # Money landed but we can't fulfill — leaves order pending_payment.
        # Logged loudly so admin can refund or restock-and-fulfill manually.
        # No receipt sent: the order is not actually fulfilled.
        logger.error(
            "FUNDS CAPTURED but stock depleted on webhook — order=%s product=%s "
            "requested=%s available=%s. Order left as pending_payment for manual review.",
            order.id, exc.product_id, exc.requested, exc.available,
        )
        return

    # ---------- Receipt (best-effort, never raises) ----------
    recipient = (resource.get("payer") or {}).get("email_address")
    if recipient:
        email_service.send_order_receipt(order, recipient)
    else:
        logger.warning(
            "No payer email in PayPal capture event for order %s; receipt skipped.",
            order.id,
        )
