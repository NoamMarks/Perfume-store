from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

OrderStatusLiteral = Literal["pending_payment", "paid", "shipped"]


class CartItemIn(BaseModel):
    """A single line item submitted by the client when starting a checkout.

    Note: client never sends price — the server resolves it from the database.
    """

    product_id: int
    quantity: int = Field(gt=0)


class OrderItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    quantity: int
    price_at_time_of_purchase: float


class OrderRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None
    total_amount: float
    status: OrderStatusLiteral
    paypal_transaction_id: str | None
    created_at: datetime
    items: list[OrderItemRead]


class OrderPage(BaseModel):
    items: list[OrderRead]
    total: int
    limit: int
    offset: int


class OrderStatusUpdate(BaseModel):
    status: OrderStatusLiteral


# ---------- Checkout / PayPal ----------


class CheckoutRequest(BaseModel):
    items: list[CartItemIn] = Field(min_length=1)
    return_url: HttpUrl
    cancel_url: HttpUrl


class CheckoutResponse(BaseModel):
    order_id: int
    paypal_order_id: str
    approval_url: str
    total_amount: float


class CaptureResponse(BaseModel):
    order_id: int
    status: OrderStatusLiteral
