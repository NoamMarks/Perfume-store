import type {
  CaptureResponse,
  CheckoutRequest,
  CheckoutResponse,
  OrderListParams,
  OrderPage,
  OrderRead,
  OrderStatusUpdate,
  ProductCreate,
  ProductListParams,
  ProductPage,
  ProductRead,
  ProductUpdate,
  Token,
  UserRead,
} from "@/types/api";

// ============================================================
// Base configuration
// ============================================================

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// Default per-request timeout. Server components that fetch during
// `next build` will otherwise hang if the backend is sleeping (Neon free
// tier) or unreachable, and Vercel's static-generation step will blow its
// 60s budget. Keep this well under that budget.
const DEFAULT_TIMEOUT_MS = 12_000;

// ============================================================
// Generic fetch helper
// ============================================================

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    const message =
      typeof body === "object" && body !== null && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : `HTTP ${status}`;
    super(message);
    this.name = "ApiClientError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** JWT token for admin endpoints. */
  token?: string;
  /** Override the default per-request timeout in milliseconds. */
  timeoutMs?: number;
}

/**
 * Thin wrapper around `fetch` that:
 * - Prefixes relative paths with BASE_URL
 * - Serialises JSON bodies
 * - Aborts after `timeoutMs` (default DEFAULT_TIMEOUT_MS)
 * - Throws `ApiClientError` on non-2xx responses
 * - Returns parsed JSON (or `null` for 204 No Content)
 */
async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body,
    token,
    headers: extraHeaders,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal: callerSignal,
    ...init
  } = options;

  const headers = new Headers(extraHeaders);
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  // Propagate an externally-provided AbortSignal if one was passed in.
  if (callerSignal) {
    if (callerSignal.aborted) controller.abort();
    else callerSignal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    let errorBody: unknown;
    try {
      errorBody = await res.json();
    } catch {
      errorBody = await res.text();
    }
    throw new ApiClientError(res.status, errorBody);
  }

  // 204 No Content (e.g. DELETE)
  if (res.status === 204) return null as T;

  return res.json() as Promise<T>;
}

// ============================================================
// Product endpoints (public)
// ============================================================

function listProducts(params: ProductListParams = {}): Promise<ProductPage> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      qs.set(key, String(value));
    }
  }
  const query = qs.toString();
  return request<ProductPage>(`/api/products${query ? `?${query}` : ""}`);
}

function getProduct(id: number): Promise<ProductRead> {
  return request<ProductRead>(`/api/products/${id}`);
}

// ============================================================
// Product endpoints (admin)
// ============================================================

function createProduct(
  token: string,
  data: ProductCreate,
): Promise<ProductRead> {
  return request<ProductRead>("/api/products", {
    method: "POST",
    body: data,
    token,
  });
}

function updateProduct(
  token: string,
  id: number,
  data: ProductUpdate,
): Promise<ProductRead> {
  return request<ProductRead>(`/api/products/${id}`, {
    method: "PUT",
    body: data,
    token,
  });
}

function deleteProduct(token: string, id: number): Promise<null> {
  return request<null>(`/api/products/${id}`, {
    method: "DELETE",
    token,
  });
}

// ============================================================
// Checkout endpoints (public)
// ============================================================

function checkout(payload: CheckoutRequest): Promise<CheckoutResponse> {
  return request<CheckoutResponse>("/api/orders/checkout", {
    method: "POST",
    body: payload,
  });
}

function captureOrder(orderId: number): Promise<CaptureResponse> {
  return request<CaptureResponse>(`/api/orders/${orderId}/capture`, {
    method: "POST",
  });
}

// ============================================================
// Order endpoints (admin)
// ============================================================

function listOrders(
  token: string,
  params: OrderListParams = {},
): Promise<OrderPage> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      qs.set(key, String(value));
    }
  }
  const query = qs.toString();
  return request<OrderPage>(`/api/orders${query ? `?${query}` : ""}`, {
    token,
  });
}

function getOrder(token: string, orderId: number): Promise<OrderRead> {
  return request<OrderRead>(`/api/orders/${orderId}`, { token });
}

function updateOrderStatus(
  token: string,
  orderId: number,
  payload: OrderStatusUpdate,
): Promise<OrderRead> {
  return request<OrderRead>(`/api/orders/${orderId}/status`, {
    method: "PUT",
    body: payload,
    token,
  });
}

/**
 * Fetch a PDF invoice as a Blob. The endpoint streams binary data, so this
 * bypasses the JSON `request()` helper.
 */
async function downloadInvoice(
  token: string,
  orderId: number,
): Promise<Blob> {
  const res = await fetch(`${BASE_URL}/api/orders/${orderId}/invoice`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    let errorBody: unknown;
    try {
      errorBody = await res.json();
    } catch {
      errorBody = await res.text();
    }
    throw new ApiClientError(res.status, errorBody);
  }

  return res.blob();
}

// ============================================================
// Auth endpoints
// ============================================================

async function loginAdmin(
  email: string,
  password: string,
): Promise<Token> {
  const formData = new URLSearchParams();
  formData.set("username", email);
  formData.set("password", password);

  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => res.text());
    throw new ApiClientError(res.status, errorBody);
  }

  return res.json() as Promise<Token>;
}

function getMe(token: string): Promise<UserRead> {
  return request<UserRead>("/api/auth/me", { token });
}

// ============================================================
// Public API surface
// ============================================================

const api = {
  products: {
    list: listProducts,
    get: getProduct,
    create: createProduct,
    update: updateProduct,
    delete: deleteProduct,
  },
  orders: {
    list: listOrders,
    get: getOrder,
    updateStatus: updateOrderStatus,
    downloadInvoice,
  },
  checkout,
  captureOrder,
  auth: {
    login: loginAdmin,
    me: getMe,
  },
} as const;

export default api;
