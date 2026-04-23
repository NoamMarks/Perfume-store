"""Transactional email via Resend.

Currently exposes one function: send_order_receipt. The function is
fire-and-forget — it never raises. Caller (webhook handler) treats email
delivery as best-effort so a Resend outage cannot block the webhook ack
to PayPal or roll back the paid-order transaction.
"""

from __future__ import annotations

import html
import logging

import resend

from app.core.config import settings
from app.models.order import Order

logger = logging.getLogger(__name__)


def send_order_receipt(order: Order, recipient_email: str) -> bool:
    """Send an HTML order receipt to the customer.

    Returns True on a successful Resend call, False on any failure
    (missing config, invalid email, network error, Resend 4xx/5xx).
    Never raises.
    """

    if not settings.RESEND_API_KEY:
        logger.warning(
            "RESEND_API_KEY is not configured; skipping receipt for order %s.",
            order.id,
        )
        return False

    if not recipient_email:
        logger.warning(
            "No recipient email supplied; skipping receipt for order %s.",
            order.id,
        )
        return False

    try:
        resend.api_key = settings.RESEND_API_KEY
        resend.Emails.send(
            {
                "from": settings.FROM_EMAIL,
                "to": [recipient_email],
                "subject": f"Your Deluxe Sense order #{order.id}",
                "html": _render_receipt_html(order),
            }
        )
        logger.info(
            "Sent order receipt for order %s to %s.", order.id, recipient_email
        )
        return True
    except Exception:
        # Log but don't raise — email failure must not affect the webhook ack.
        logger.exception(
            "Failed to send order receipt for order %s to %s.",
            order.id,
            recipient_email,
        )
        return False


# ----------------------------------------------------------------------
# HTML rendering
# ----------------------------------------------------------------------


def _render_receipt_html(order: Order) -> str:
    rows: list[str] = []
    for item in order.items:
        product = item.product
        name = html.escape(product.name)
        meta = html.escape(f"{product.brand} · {product.concentration}")
        line_total = item.price_at_time_of_purchase * item.quantity
        rows.append(
            f"""
            <tr>
              <td style="padding:14px 0;border-bottom:1px solid #2a2520;font-size:14px;color:#e5e5e5;">
                <div style="color:#fff;">{name}</div>
                <div style="margin-top:2px;font-size:11px;color:#7a7a7a;letter-spacing:0.05em;">{meta}</div>
              </td>
              <td style="padding:14px 0;border-bottom:1px solid #2a2520;text-align:right;font-size:14px;color:#a0a0a0;">
                {item.quantity}
              </td>
              <td style="padding:14px 0;border-bottom:1px solid #2a2520;text-align:right;font-size:14px;color:#e5e5e5;white-space:nowrap;">
                ${line_total:,.2f}
              </td>
            </tr>
            """
        )

    items_html = "".join(rows)
    total = f"${order.total_amount:,.2f}"
    order_id = order.id

    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Your Deluxe Sense Order</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Helvetica Neue',Arial,sans-serif;color:#e5e5e5;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0a0a;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#141414;border:1px solid #2a2520;">
          <!-- Header -->
          <tr>
            <td style="padding:32px 40px 24px;border-bottom:1px solid #2a2520;">
              <div style="font-family:Georgia,'Playfair Display',serif;font-size:22px;font-weight:600;color:#c9a96e;letter-spacing:0.18em;text-transform:uppercase;">
                DELUXE SENSE
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 40px 8px;">
              <h1 style="margin:0 0 10px;font-family:Georgia,'Playfair Display',serif;font-size:24px;font-weight:500;color:#ffffff;">
                Thank you for your order
              </h1>
              <p style="margin:0 0 28px;font-size:14px;line-height:1.6;color:#a0a0a0;">
                Order <strong style="color:#c9a96e;">#{order_id}</strong> has been received and is being prepared with care.
              </p>

              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                <thead>
                  <tr>
                    <th style="text-align:left;padding:8px 0;border-bottom:1px solid #2a2520;font-size:11px;color:#7a7a7a;text-transform:uppercase;letter-spacing:0.18em;font-weight:600;">Item</th>
                    <th style="text-align:right;padding:8px 0;border-bottom:1px solid #2a2520;font-size:11px;color:#7a7a7a;text-transform:uppercase;letter-spacing:0.18em;font-weight:600;">Qty</th>
                    <th style="text-align:right;padding:8px 0;border-bottom:1px solid #2a2520;font-size:11px;color:#7a7a7a;text-transform:uppercase;letter-spacing:0.18em;font-weight:600;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items_html}
                </tbody>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
                <tr>
                  <td style="padding:14px 0;text-align:right;">
                    <span style="font-size:11px;color:#7a7a7a;text-transform:uppercase;letter-spacing:0.18em;">Total Paid</span>
                    &nbsp;&nbsp;
                    <span style="font-family:Georgia,'Playfair Display',serif;font-size:22px;color:#c9a96e;font-weight:600;">{total}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px 32px;border-top:1px solid #2a2520;font-size:12px;color:#7a7a7a;text-align:center;letter-spacing:0.05em;">
              Deluxe Sense — Every scent tells a story.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""
