"""Thin PayPal REST API client.

Covers the three operations our app needs:
  - get_access_token (cached in-memory until ~1 minute before expiry)
  - create_order   (POST /v2/checkout/orders)
  - capture_order  (POST /v2/checkout/orders/{id}/capture)
  - verify_webhook_signature (POST /v1/notifications/verify-webhook-signature)
"""

from __future__ import annotations

import logging
import time
from typing import Any

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)

_HTTP_TIMEOUT = 30.0


class PayPalError(Exception):
    """Raised when a PayPal API call returns a non-2xx response."""

    def __init__(self, status_code: int, body: str) -> None:
        super().__init__(f"PayPal API error {status_code}: {body}")
        self.status_code = status_code
        self.body = body


# ---------- Access token (in-memory cache) ----------

_token_cache: dict[str, Any] = {"access_token": None, "expires_at": 0.0}


def _get_access_token() -> str:
    """Fetch (and cache) an OAuth2 access token via the client-credentials flow."""

    now = time.time()
    cached = _token_cache.get("access_token")
    if cached and _token_cache["expires_at"] > now + 60:
        return cached

    response = httpx.post(
        f"{settings.paypal_api_base}/v1/oauth2/token",
        auth=(settings.PAYPAL_CLIENT_ID, settings.PAYPAL_SECRET),
        data={"grant_type": "client_credentials"},
        headers={"Accept": "application/json", "Accept-Language": "en_US"},
        timeout=_HTTP_TIMEOUT,
    )
    if response.status_code != 200:
        raise PayPalError(response.status_code, response.text)

    data = response.json()
    _token_cache["access_token"] = data["access_token"]
    _token_cache["expires_at"] = now + int(data["expires_in"])
    return data["access_token"]


def _auth_headers() -> dict[str, str]:
    return {
        "Authorization": f"Bearer {_get_access_token()}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }


# ---------- Orders v2 ----------


def create_order(
    *,
    amount: float,
    reference_id: str,
    return_url: str,
    cancel_url: str,
) -> dict[str, Any]:
    """Create a PayPal order with intent=CAPTURE.

    Returns the parsed JSON body. Caller extracts `id` and the `approve` link.
    """

    payload = {
        "intent": "CAPTURE",
        "purchase_units": [
            {
                "reference_id": reference_id,
                "amount": {
                    "currency_code": settings.PAYPAL_CURRENCY,
                    "value": f"{amount:.2f}",
                },
            }
        ],
        "application_context": {
            "return_url": return_url,
            "cancel_url": cancel_url,
            "user_action": "PAY_NOW",
            "shipping_preference": "NO_SHIPPING",
        },
    }

    response = httpx.post(
        f"{settings.paypal_api_base}/v2/checkout/orders",
        json=payload,
        headers=_auth_headers(),
        timeout=_HTTP_TIMEOUT,
    )
    if response.status_code not in (200, 201):
        raise PayPalError(response.status_code, response.text)
    return response.json()


def capture_order(paypal_order_id: str) -> dict[str, Any]:
    """Capture an approved PayPal order. Returns the parsed capture response."""

    response = httpx.post(
        f"{settings.paypal_api_base}/v2/checkout/orders/{paypal_order_id}/capture",
        json={},
        headers=_auth_headers(),
        timeout=_HTTP_TIMEOUT,
    )
    # PayPal returns 201 on first capture; 422 if already captured.
    if response.status_code not in (200, 201):
        raise PayPalError(response.status_code, response.text)
    return response.json()


def extract_approval_url(order_response: dict[str, Any]) -> str:
    """Pull the `approve` link from a PayPal order response."""

    for link in order_response.get("links", []):
        if link.get("rel") == "approve":
            return link["href"]
    raise PayPalError(0, "No 'approve' link in PayPal order response")


# ---------- Webhook verification ----------


_WEBHOOK_HEADER_KEYS = (
    "PAYPAL-AUTH-ALGO",
    "PAYPAL-CERT-URL",
    "PAYPAL-TRANSMISSION-ID",
    "PAYPAL-TRANSMISSION-SIG",
    "PAYPAL-TRANSMISSION-TIME",
)


def verify_webhook_signature(
    headers: dict[str, str], raw_body: bytes
) -> bool:
    """Verify a webhook event by calling PayPal's verification endpoint.

    `headers` should be a case-insensitive mapping (FastAPI `request.headers`
    qualifies). Returns True on SUCCESS, False otherwise.
    """

    if not settings.PAYPAL_WEBHOOK_ID:
        logger.error(
            "PAYPAL_WEBHOOK_ID is not configured; refusing to verify signature."
        )
        return False

    # Normalize header lookup — PayPal's headers may arrive in any case.
    lower = {k.lower(): v for k, v in headers.items()}
    missing = [h for h in _WEBHOOK_HEADER_KEYS if h.lower() not in lower]
    if missing:
        logger.warning("PayPal webhook missing required headers: %s", missing)
        return False

    import json

    try:
        webhook_event = json.loads(raw_body)
    except json.JSONDecodeError:
        logger.warning("PayPal webhook body is not valid JSON.")
        return False

    payload = {
        "auth_algo": lower["paypal-auth-algo"],
        "cert_url": lower["paypal-cert-url"],
        "transmission_id": lower["paypal-transmission-id"],
        "transmission_sig": lower["paypal-transmission-sig"],
        "transmission_time": lower["paypal-transmission-time"],
        "webhook_id": settings.PAYPAL_WEBHOOK_ID,
        "webhook_event": webhook_event,
    }

    response = httpx.post(
        f"{settings.paypal_api_base}/v1/notifications/verify-webhook-signature",
        json=payload,
        headers=_auth_headers(),
        timeout=_HTTP_TIMEOUT,
    )
    if response.status_code != 200:
        logger.error(
            "PayPal verification call failed: %s %s",
            response.status_code,
            response.text,
        )
        return False
    return response.json().get("verification_status") == "SUCCESS"
