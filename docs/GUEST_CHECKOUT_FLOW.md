# LookBD — Guest Checkout & Order Tracking Flow (`GUEST_CHECKOUT_FLOW.md`)

> **Phase:** 2.2 — Database Schema & Customer Roles  
> **Role:** Guest Customer (No account required, no `users` record created)  
> **References:** [DATABASE_SCHEMA.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/DATABASE_SCHEMA.md), [CUSTOMER_ORDER_FLOW.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/CUSTOMER_ORDER_FLOW.md)

---

## 1. Guest Cart Lifecycle

1. **Adding Items Without Login:**
   - Guest clicks `Add to Cart` on a `ProductCard` or `ProductInfo` (or `Buy Now`, which adds the item and navigates directly to `/checkout`).
   - `CartContext` updates state via `useReducer` and persists `{ items, couponCode }` to `localStorage` (`lookbd_guest_cart`).
   - Cart remains intact across page reloads and browser restarts.
2. **Cart Validation Before Checkout:**
   - When opening `/cart` or `/checkout`, frontend calls `POST /api/v1/cart/validate` with `{ items, couponCode }` to fetch authoritative live prices, stock availability, and coupon discount from MongoDB.

---

## 2. Guest Checkout Flow (No Account Creation)

1. **Access:**
   - `/checkout` is accessible to **both** authenticated users and guests (guests are **not** forced to `/login`).
   - A subtle optional banner ("Already have an account? Log in") may appear, without blocking checkout.
2. **Checkout Form Fields:**
   - Full Name (`customer.name`, required)
   - Mobile Number (`customer.phone`, required — BD format)
   - Email Address (`customer.email`, optional for guests)
   - Full Delivery Address (`customer.address`, required)
   - Delivery Zone (`Inside Dhaka` / `Outside Dhaka`) & Payment Method (`cod`, `bkash`, `nagad`, `sslcommerz`)
3. **Order Submission (`POST /api/v1/orders`):**
   - Endpoint accepts unauthenticated requests (`optionalAuthMiddleware`).
   - **Strict Rule:** Backend **does NOT** create any document in `users`.
   - **OrderService** validates items, checks & atomically decrements product stock, computes totals server-side, and inserts into `orders`:
     - `customer.userId = null`
     - `isGuestOrder = true`
     - `customer = { userId: null, name, phone, email: email || null, address }`
     - `items = [...]` (immutable price/title/image snapshots)
   - Returns `201 Created` with `{ orderNumber, totalAmount, status, createdAt }`.
4. **Post-Order Confirmation (`/order-success`):**
   - Frontend clears `lookbd_guest_cart` in `CartContext` and `localStorage`.
   - Displays `orderNumber` and reminds the guest to keep their **Order ID + Phone Number** for order tracking.

---

## 3. Secure Guest Order Tracking (Phone OTP Verification)

Because `orderNumber` alone can be guessed or enumerated, **no customer PII or order details are ever returned by `orderNumber` alone**.

### Step-by-Step Verification Flow
1. **Step 1 — Request OTP (`POST /api/v1/orders/track/request-otp`):**
   - Guest enters `orderNumber` and `phone` on `/track-order`.
   - Backend normalizes `phone` and queries `orders` for `{ orderNumber, "customer.phone": normalizedPhone }`.
   - **Anti-Enumeration:** If no match is found, return a generic `404` / neutral message without revealing whether the Order ID exists for another phone number. Apply rate limiting (e.g., max 5 OTP requests per 15 minutes per IP/order).
   - Backend generates a 6-digit OTP, stores `sha256(otp)` in `order_tracking_otps` with `expiresAt = now + 5 minutes` and `attempts = 0`, and dispatches the OTP via SMS gateway (or server log/dev preview in non-production testing).
2. **Step 2 — Verify OTP (`POST /api/v1/orders/track/verify-otp`):**
   - Guest submits `{ orderNumber, phone, otp }`.
   - Backend checks `order_tracking_otps`:
     - Rejects if expired or `attempts >= 5`.
     - Compares `sha256(otp)` using constant-time comparison. On mismatch, increments `attempts`.
     - On match, deletes the OTP record and returns the order tracking payload.
3. **Step 3 — Safe Tracking Response:**
   - Returns order status, `statusHistory` timeline, `items` (title, variant, quantity, unitPrice, image), `totalAmount`, `paymentMethod`, `paymentStatus`, and **masked** customer info (e.g., masked phone `017****3820`, city/area) to further protect privacy.
