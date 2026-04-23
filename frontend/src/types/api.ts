// ============================================================
// TypeScript interfaces mirroring backend Pydantic schemas.
// Keep in sync with: backend/app/schemas/*.py
// ============================================================

// ---------- Products ----------

export interface ProductRead {
  id: number;
  name: string;
  brand: string;
  concentration: string;
  description: string;
  top_notes: string;
  heart_notes: string;
  base_notes: string;
  price: number;
  stock_quantity: number;
  image_url: string | null;
}

export interface ProductPage {
  items: ProductRead[];
  total: number;
  limit: number;
  offset: number;
}

/** Query parameters accepted by GET /api/products */
export interface ProductListParams {
  limit?: number;
  offset?: number;
  brand?: string;
  concentration?: string;
  min_price?: number;
  max_price?: number;
  search?: string;
}

/** Payload for POST /api/products (mirroring ProductCreate schema). */
export interface ProductCreate {
  name: string;
  brand: string;
  concentration: string;
  description?: string;
  top_notes?: string;
  heart_notes?: string;
  base_notes?: string;
  price: number;
  stock_quantity?: number;
  image_url?: string | null;
}

/** Payload for PUT /api/products/{id} (all fields optional). */
export interface ProductUpdate {
  name?: string;
  brand?: string;
  concentration?: string;
  description?: string;
  top_notes?: string;
  heart_notes?: string;
  base_notes?: string;
  price?: number;
  stock_quantity?: number;
  image_url?: string | null;
}

// ---------- Orders ----------

export type OrderStatus = "pending_payment" | "paid" | "shipped";

export interface OrderItemRead {
  id: number;
  product_id: number;
  quantity: number;
  price_at_time_of_purchase: number;
}

export interface OrderRead {
  id: number;
  user_id: number | null;
  total_amount: number;
  status: OrderStatus;
  paypal_transaction_id: string | null;
  created_at: string; // ISO 8601 datetime from the server
  items: OrderItemRead[];
}

export interface OrderPage {
  items: OrderRead[];
  total: number;
  limit: number;
  offset: number;
}

/** Payload for PUT /api/orders/{id}/status. */
export interface OrderStatusUpdate {
  status: OrderStatus;
}

/** Params for admin GET /api/orders */
export interface OrderListParams {
  limit?: number;
  offset?: number;
  status?: OrderStatus;
}

// ---------- Checkout / PayPal ----------

/** A single line item the client sends when starting checkout. */
export interface CartItemIn {
  product_id: number;
  quantity: number;
}

export interface CheckoutRequest {
  items: CartItemIn[];
  return_url: string;
  cancel_url: string;
}

export interface CheckoutResponse {
  order_id: number;
  paypal_order_id: string;
  approval_url: string;
  total_amount: number;
}

export interface CaptureResponse {
  order_id: number;
  status: OrderStatus;
}

// ---------- Auth ----------

export interface Token {
  access_token: string;
  token_type: string;
}

export interface UserRead {
  id: number;
  email: string;
  is_admin: boolean;
}

// ---------- Error shapes ----------

/** Shape of a FastAPI HTTPException JSON body. */
export interface ApiError {
  detail: string | Record<string, unknown>;
}

/** Specific shape for the insufficient_stock error from POST /checkout. */
export interface InsufficientStockDetail {
  error: "insufficient_stock";
  product_id: number;
  requested: number;
  available: number;
}
