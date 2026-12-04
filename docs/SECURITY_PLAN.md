# LookBD — Security & Environment Plan (`SECURITY_PLAN.md`)

> **Phase:** 2.3 — API & Authentication Architecture  
> **References:** [DATABASE_SCHEMA.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/DATABASE_SCHEMA.md), [AUTHENTICATION_FLOW.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/AUTHENTICATION_FLOW.md)

---

## 1. Authentication & Session Security
- **Single Auth Authority:** Better Auth handles password hashing, session tokens, CSRF/origin checks, and JWT/JWKS issuance. No second independent JWT system.
- **HTTP-Only Cookies:** Better Auth session cookies are `HttpOnly`, `SameSite=Lax` (or `None; Secure` in cross-site HTTPS production), and `Secure` in production (`NODE_ENV === "production"`).
- **No Insecure Token Storage:** Never store session tokens or JWTs in `localStorage` or `sessionStorage`. Only non-sensitive guest cart items (`lookbd_guest_cart`) are stored in `localStorage`.
- **Role Protection:** `role` has `input: false` in Better Auth `additionalFields`, preventing privilege escalation during sign-up. Admin accounts are seeded via a secure server-side CLI script or promoted only by an existing `"admin"`.

---

## 2. Authorization Matrix

| Capability | Guest Customer | Registered Customer (`"user"`) | Admin (`"admin"`) |
| :--- | :---: | :---: | :---: |
| Browse catalog, search, filter | Yes | Yes | Yes |
| Local cart & server validation | Yes | Yes (DB-persisted) | Yes |
| Place order (Checkout) | Yes (`isGuestOrder: true`) | Yes (`isGuestOrder: false`) | Yes |
| Track order via Order ID + Phone OTP | Yes | Yes | Yes |
| View own order history & detail | No | Yes (own `userId` only) | Yes (all orders) |
| Manage wishlist & post reviews | No | Yes | Yes |
| Manage products, categories, brands, coupons, orders, users | No | No | Yes |

---

## 3. Input Validation & Injection Prevention (No Zod)
- **Strict TypeScript Validation (`server/src/utils/validators.ts`):**
  - Every controller validates required fields, string lengths, numeric bounds (`quantity >= 1`, `price > 0`, `rating 1..5`), email format, and BD phone regex (`^(\+?8801|01)[3-9]\d{8}$`) using explicit TypeScript validator functions.
- **MongoDB Injection Prevention:**
  - Never pass raw `req.body` or `req.query` objects directly into MongoDB filter operators (`$gt`, `$ne`, `$where`, `$regex`).
  - Always extract whitelisted fields into typed variables, escape regex special characters in search queries, and validate `ObjectId.isValid(id)` before calling `new ObjectId(id)`.
  - Never trust client-submitted product prices, discounts, or totals—always recompute from MongoDB `products` and `coupons` on the server.

---

## 4. Network, Rate Limiting & Order Tracking Security
- **CORS:** Strict origin allowlist (`CLIENT_URL`) with `credentials: true`.
- **Security Headers:** `helmet` middleware on Express (configured to allow Cloudinary image origins).
- **Rate Limiting:** `express-rate-limit`:
  - Auth endpoints (`/api/auth/*`): 20 requests / 15 min per IP.
  - Guest Order Tracking OTP (`/api/v1/orders/track/*`): 5 requests / 15 min per IP/order.
  - General API (`/api/v1/*`): 100 requests / min per IP.
- **Guest Order Tracking Privacy:**
  - Never return order details by `orderNumber` alone.
  - Require `orderNumber` + `phone` -> verify SHA-256/HMAC-hashed 6-digit OTP (`order_tracking_otps` TTL 5 min, max 5 attempts) -> return masked phone (`017****3820`) and status timeline only.

---

## 5. Cloudinary Upload Restrictions
- **Auth:** Upload endpoint (`POST /api/v1/admin/upload`) restricted to `requireAuth` + `requireRole("admin")`.
- **File Filter (`multer` memory storage):**
  - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp` only.
  - Max file size: `5 MB`.
  - Files are streamed from memory buffer to Cloudinary inside a dedicated `lookbd/` folder; no local disk writes.

---

## 6. Environment Variables

### Frontend (`client/.env`)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | Yes | Backend API base URL (e.g., `http://localhost:5000`) |
| `VITE_BETTER_AUTH_URL` | Yes | Better Auth base URL (e.g., `http://localhost:5000`) |

### Backend (`server/.env`)
| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | Yes | Express server port (default `5000`) |
| `NODE_ENV` | Yes | `development` \| `production` |
| `DATABASE_URL` | Yes | MongoDB connection string |
| `DATABASE_NAME` | Yes | Target MongoDB database name (e.g., `lookbd`) |
| `BETTER_AUTH_SECRET` | Yes | High-entropy secret (min 32 chars) for Better Auth signing |
| `BETTER_AUTH_URL` | Yes | Public backend URL (e.g., `http://localhost:5000`) |
| `CLIENT_URL` | Yes | Frontend origin for CORS & Better Auth `trustedOrigins` (e.g., `http://localhost:5173`) |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret |
| `OTP_HMAC_SECRET` | Yes | Secret used to hash guest tracking OTPs |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth client ID (if Google login enabled) |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret (if Google login enabled) |
