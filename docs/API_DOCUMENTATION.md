# LookBD — REST API Documentation (`API_DOCUMENTATION.md`)

> **Phase:** 2.3 — API & Authentication Architecture  
> **Base URL:** `${VITE_API_URL}/api/v1` (Auth endpoints at `${VITE_BETTER_AUTH_URL}/api/auth/*`)  
> **Response Envelope:**  
> - Success: `{ "success": true, "data": ..., "meta"?: { "page", "limit", "total", "totalPages" } }`  
> - Error: `{ "success": false, "message": "...", "errors"?: string[] }`

---

## 1. Better Auth Endpoints (`/api/auth/*`)
Handled directly by `toNodeHandler(auth)` mounted before `express.json()`:
- `POST /api/auth/sign-up/email` — Register (`name`, `email`, `password`; `role` forced to `"user"`).
- `POST /api/auth/sign-in/email` — Login with email & password (sets HTTP-only session cookie).
- `POST /api/auth/sign-out` — Logout and revoke session.
- `GET /api/auth/get-session` — Retrieve current authenticated user & session.
- `GET /api/auth/token` — Issue a Better Auth JWT (via `jwt()` plugin) for Bearer-token API calls.
- `GET /api/auth/jwks` — Public JSON Web Key Set for JWT verification.
- `GET /api/auth/sign-in/social` — Optional Google OAuth initiation.

---

## 2. Categories (`/api/v1/categories`)

| Method | URL | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categories` | Public | Any | List active categories (supports `?featured=true`). |
| `GET` | `/api/v1/categories/:slug` | Public | Any | Get single category by slug. |

- **`GET /api/v1/categories` Query:** `featured?: "true" | "false"`, `includeCounts?: "true" | "false"`
- **Success (`200`):** `{ success: true, data: Category[] }`
- **Errors:** `404` (category slug not found).

---

## 3. Brands (`/api/v1/brands`)

| Method | URL | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/brands` | Public | Any | List active brands. |
| `GET` | `/api/v1/brands/:slug` | Public | Any | Get single brand by slug. |

- **Success (`200`):** `{ success: true, data: Brand[] }`
- **Errors:** `404` (brand not found).

---

## 4. Products (`/api/v1/products`)

### `GET /api/v1/products`
- **Auth / Role:** Public / Any
- **Query Params:** `search`, `category` (slug), `brand` (slug), `featured` (`true`), `offer` (`true`), `minPrice`, `maxPrice`, `sort` (`newest | price_asc | price_desc | rating`), `page` (default `1`), `limit` (default `12`, max `48`)
- **Success (`200`):** `{ success: true, data: Product[], meta: { page, limit, total, totalPages } }`
- **Errors:** `400` (invalid numeric query params).

### `GET /api/v1/products/:slug`
- **Auth / Role:** Public / Any
- **Success (`200`):** `{ success: true, data: Product & { category, brand } }`
- **Errors:** `404` (product not found).

### `GET /api/v1/products/:id/related`
- **Auth / Role:** Public / Any
- **Query Params:** `limit` (default `4`)
- **Success (`200`):** `{ success: true, data: Product[] }`
- **Errors:** `400` (invalid `ObjectId`), `404` (product not found).

---

## 5. Reviews (`/api/v1/products/:productId/reviews`)

### `GET /api/v1/products/:productId/reviews`
- **Auth / Role:** Public / Any
- **Query Params:** `page`, `limit`
- **Success (`200`):** `{ success: true, data: Review[], meta }`
- **Errors:** `400` (invalid `ObjectId`).

### `POST /api/v1/products/:productId/reviews`
- **Auth / Role:** Required / `"user"` or `"admin"`
- **Body:** `{ rating: number (1-5), comment: string }`
- **Success (`201`):** `{ success: true, data: Review }`
- **Errors:** `400` (validation), `401` (unauthorized), `404` (product not found), `409` (already reviewed this product).

---

## 6. Cart (`/api/v1/cart`)

| Method | URL | Auth | Role | Body / Params | Success | Errors |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/cart` | Required | `"user"` | — | `200` Populated cart + totals | `401` |
| `POST` | `/api/v1/cart/items` | Required | `"user"` | `{ productId, quantity, variant? }` | `200` Updated cart | `400`, `401`, `404`, `409` (stock) |
| `PATCH` | `/api/v1/cart/items/:productId` | Required | `"user"` | `{ quantity, variant? }` | `200` Updated cart | `400`, `401`, `404`, `409` |
| `DELETE` | `/api/v1/cart/items/:productId` | Required | `"user"` | Query: `variant?` | `200` Updated cart | `401`, `404` |
| `POST` | `/api/v1/cart/merge` | Required | `"user"` | `{ items: GuestCartItem[] }` | `200` Merged cart | `400`, `401` |
| `POST` | `/api/v1/cart/validate` | Public | Any (Guest/User) | `{ items: CartItemInput[], couponCode? }` | `200` Live prices, stock flags, discount | `400` |

---

## 7. Wishlist (`/api/v1/wishlist`)

| Method | URL | Auth | Role | Body / Params | Success | Errors |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/wishlist` | Required | `"user"` | — | `200` `{ products: Product[] }` | `401` |
| `POST` | `/api/v1/wishlist/:productId` | Required | `"user"` | — | `200` Added/toggled wishlist | `400`, `401`, `404` |
| `DELETE` | `/api/v1/wishlist/:productId` | Required | `"user"` | — | `200` Removed from wishlist | `400`, `401` |

---

## 8. Coupons (`/api/v1/coupons`)

### `POST /api/v1/coupons/apply`
- **Auth / Role:** Public / Any (Guest & Registered)
- **Body:** `{ code: string, subtotal: number }`
- **Success (`200`):** `{ success: true, data: { code, discountType, discountValue, discountAmount } }`
- **Errors:** `400` (expired, inactive, usage limit reached, or below `minOrderAmount`), `404` (coupon not found).

---

## 9. Orders & Tracking (`/api/v1/orders`)

### `POST /api/v1/orders` (Registered & Guest Checkout)
- **Auth / Role:** Optional (`optionalAuthMiddleware`) — Guest (`customer.userId = null`, `isGuestOrder = true`) or Registered (`customer.userId = ObjectId`, `isGuestOrder = false`).
- **Body:**
  ```json
  {
    "customer": { "name": "...", "phone": "017...", "email": "...", "address": "..." },
    "deliveryZone": "inside_dhaka | outside_dhaka",
    "paymentMethod": "cod | bkash | nagad | sslcommerz",
    "couponCode": "FASHION10",
    "items": [{ "productId": "...", "quantity": 1, "variant": { "Color": "Black" } }]
  }
  ```
- **Success (`201`):** `{ success: true, data: { orderNumber, totalAmount, status, isGuestOrder, createdAt } }`
- **Errors:** `400` (validation/invalid coupon), `404` (product missing), `409` (insufficient stock).

### `GET /api/v1/orders/my`
- **Auth / Role:** Required / `"user"` (or `"admin"`)
- **Query Params:** `page`, `limit`, `status`
- **Success (`200`):** `{ success: true, data: Order[], meta }` (filtered strictly by `customer.userId === req.user.id`)
- **Errors:** `401`.

### `GET /api/v1/orders/:orderNumber`
- **Auth / Role:** Required / Owner (`order.customer.userId === req.user.id`) or `"admin"`
- **Success (`200`):** `{ success: true, data: Order }`
- **Errors:** `401`, `403` (not owner), `404`.

### `POST /api/v1/orders/track/request-otp` (Guest Order Tracking Step 1)
- **Auth / Role:** Public (Rate-limited)
- **Body:** `{ orderNumber: string, phone: string }`
- **Success (`200`):** `{ success: true, message: "If the order and phone match, an OTP has been sent." }`
- **Errors:** `400` (invalid input), `429` (rate limit exceeded).

### `POST /api/v1/orders/track/verify-otp` (Guest Order Tracking Step 2)
- **Auth / Role:** Public (Rate-limited)
- **Body:** `{ orderNumber: string, phone: string, otp: string }`
- **Success (`200`):** `{ success: true, data: { orderNumber, status, statusHistory, items, totalAmount, paymentMethod, paymentStatus, maskedPhone, createdAt } }`
- **Errors:** `400` (invalid/expired OTP), `429` (max attempts exceeded).

---

## 10. Admin Dashboard (`/api/v1/admin/*`)

**All Admin endpoints require:** `requireAuth` + `requireRole("admin")` (`401` if unauthenticated, `403` if role !== `"admin"`).

| Resource | Endpoints | Request / Query | Success | Errors |
| :--- | :--- | :--- | :--- | :--- |
| **Stats** | `GET /api/v1/admin/stats` | — | `200` KPIs (revenue, orders, users, products, recent orders) | `401`, `403` |
| **Upload** | `POST /api/v1/admin/upload` | `multipart/form-data` (`image`, max 5MB, jpg/png/webp) | `201` `{ url, publicId }` | `400`, `401`, `403`, `413` |
| **Products** | `GET /api/v1/admin/products`, `POST /api/v1/admin/products`, `PATCH /api/v1/admin/products/:id`, `DELETE /api/v1/admin/products/:id` | Product payload / `?page&limit&search` | `200` / `201` | `400`, `401`, `403`, `404`, `409` (dup slug/sku) |
| **Categories** | `GET / POST / PATCH /:id / DELETE /:id` at `/api/v1/admin/categories` | Category payload | `200` / `201` | `400`, `401`, `403`, `404`, `409` |
| **Brands** | `GET / POST / PATCH /:id / DELETE /:id` at `/api/v1/admin/brands` | Brand payload | `200` / `201` | `400`, `401`, `403`, `404`, `409` |
| **Orders** | `GET /api/v1/admin/orders`, `PATCH /api/v1/admin/orders/:id/status` | `?status&isGuestOrder&page&limit` / `{ status, paymentStatus?, note? }` | `200` | `400`, `401`, `403`, `404` |
| **Coupons** | `GET / POST / PATCH /:id / DELETE /:id` at `/api/v1/admin/coupons` | Coupon payload | `200` / `201` | `400`, `401`, `403`, `404`, `409` |
| **Users** | `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/:id` | `?role&page&limit` / `{ isActive?, role? }` | `200` | `400`, `401`, `403`, `404` |
