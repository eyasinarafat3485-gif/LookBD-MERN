# LookBD — Registered Customer Order Flow (`CUSTOMER_ORDER_FLOW.md`)

> **Phase:** 2.2 — Database Schema & Customer Roles  
> **Role:** Registered Customer (`role: "user"`)  
> **References:** [DATABASE_SCHEMA.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/DATABASE_SCHEMA.md), [PROJECT_ARCHITECTURE.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/PROJECT_ARCHITECTURE.md)

---

## 1. Cart Persistence & Guest-to-User Merge

1. **Before Login (Guest State):**
   - Items added to cart are stored in `localStorage` (`lookbd_guest_cart`).
2. **Upon Login / Registration (`AUTH_SUCCESS`):**
   - Frontend checks if `lookbd_guest_cart` has items.
   - Calls `POST /api/v1/cart/merge` with `{ items: guestItems }`.
   - Backend (`CartService.mergeGuestCart`):
     - Fetches user's existing `carts` document (keyed by `userId: ObjectId`).
     - Validates each `productId` against `products` (active & in stock).
     - Merges matching `(productId, variant)` quantities and caps each item at `product.stock`.
     - Saves updated `carts` document and returns the merged cart.
   - Frontend clears `lookbd_guest_cart` and hydrates `CartContext` from the server response.
3. **Ongoing Cart Mutations (Authenticated):**
   - `Add to Cart`, `QuantityStepper`, `Remove`, and `Apply Coupon` call `/api/v1/cart/*` so the cart persists across devices.

---

## 2. Registered Checkout & Order Creation

1. **Pre-fill Checkout Form:**
   - `CheckoutPage` pre-fills `name`, `email`, `phone`, and `defaultAddress` from `AuthContext.user` (user may edit them for this specific order).
2. **Delivery & Coupon Calculation:**
   - User selects delivery zone (e.g., Inside Dhaka / Outside Dhaka) and payment method (`cod`, `bkash`, `nagad`, `sslcommerz`).
   - User can apply a coupon (e.g., `FASHION10`); backend validates `coupons` rules (`isActive`, `expiresAt`, `minOrderAmount`, `usageLimit`).
3. **Order Submission (`POST /api/v1/orders`):**
   - `authMiddleware` verifies Better Auth session (`req.user.id`, `req.user.role === "user"`).
   - **OrderService** executes:
     1. Fetches current prices & stock directly from `products` (never trusts client-submitted prices).
     2. Atomically decrements stock per item (`findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })`). If any item fails stock check, rolls back previous decrements and throws `409 Conflict`.
     3. Computes `subtotal`, `deliveryCharge`, `discount`, and `totalAmount` on the server.
     4. Increments `coupons.usedCount` if a coupon was applied.
     5. Inserts document into `orders` with:
        - `customer.userId = new ObjectId(req.user.id)`
        - `isGuestOrder = false`
        - Full `customer` snapshot (`name`, `phone`, `email`, `address`)
        - Full `items` snapshot (`title`, `slug`, `sku`, `image`, `variant`, `unitPrice`, `quantity`, `lineTotal`)
        - `status = "pending"`, `statusHistory = [{ status: "pending", changedAt: now }]`
     6. Clears the user's `carts` document.
   - Returns `201 Created` with the created order (`orderNumber`, `totalAmount`, `status`).

---

## 3. Order History, Tracking & Post-Purchase

1. **Order History (`/my-account`):**
   - Calls `GET /api/v1/orders/my` (paginated, sorted by `createdAt: -1`).
   - Query filters strictly by `{ "customer.userId": new ObjectId(req.user.id) }`.
2. **Order Detail (`/my-account/orders/:orderNumber`):**
   - Calls `GET /api/v1/orders/:orderNumber`; backend verifies `order.customer.userId.equals(req.user.id)` (or `req.user.role === "admin"`).
   - Historical snapshots are always preserved even if the product is later edited/deleted or the user changes their profile phone/address.
3. **Product Reviews:**
   - Registered users can submit reviews (`POST /api/v1/products/:id/reviews`).
   - Backend checks `orders` for `{ "customer.userId": userId, "items.productId": productId, status: "delivered" }` to set `isVerifiedPurchase`.
