# LookBD — Database Schema (`DATABASE_SCHEMA.md`)

> **Phase:** 2.2 — Database Schema & Customer Roles  
> **Driver:** Official Native MongoDB Node.js Driver (`mongodb`)  
> **Prohibited:** Mongoose, Prisma, Sequelize, TypeORM, Zod  
> **References:** [REFERENCE_ANALYSIS.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/REFERENCE_ANALYSIS.md), [PROJECT_ARCHITECTURE.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/PROJECT_ARCHITECTURE.md)

---

## 1. User Roles & Customer Types

| Customer Type | Stored in `users`? | `role` Value | Capabilities |
| :--- | :--- | :--- | :--- |
| **Registered Customer** | Yes | `"user"` | Profile management, persistent DB cart, wishlist, saved addresses, order history, product reviews, instant order tracking. |
| **Admin** | Yes | `"admin"` | Full admin dashboard access (products, categories, brands, orders, coupons, users). Cannot be self-assigned via public registration; assigned only via secure seed script or existing admin action. |
| **Guest Customer** | **No** | N/A | Browses catalog, persists cart locally, places orders via Guest Checkout without creating an account. Customer snapshot is stored **only** inside the `orders` collection (`customer.userId = null`, `isGuestOrder = true`). |

---

## 2. Better Auth-Managed Collections

Better Auth's MongoDB Adapter (`mongodbAdapter(db)`) manages authentication and session tables natively. We configure Better Auth to use `users` as the user model name (`user: { modelName: "users" }`) and do **not** duplicate auth collections (`sessions`, `accounts`, `verifications`, `jwks`).

### `users` (Extended Better Auth User Collection)
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `name` | `string` | Yes | 2–80 chars, trimmed |
| `email` | `string` | Yes | Valid email format, lowercase, unique |
| `emailVerified` | `boolean` | Yes | Default `false` |
| `image` | `string \| null` | No | Avatar URL |
| `role` | `"user" \| "admin"` | Yes | Default `"user"` (server-enforced on sign-up) |
| `phone` | `string \| null` | No | Bangladesh phone format (`^(\+?8801\|01)[3-9]\d{8}$`) |
| `defaultAddress` | `string \| null` | No | Optional saved shipping address |
| `isActive` | `boolean` | Yes | Default `true` (allows admin account suspension) |
| `createdAt` | `Date` | Yes | Managed by Better Auth |
| `updatedAt` | `Date` | Yes | Managed by Better Auth |

- **Indexes:** `{ email: 1 }` (unique), `{ role: 1 }`.
- **Related Better Auth Collections (auto-managed):** `session`, `account`, `verification`, `jwks`.

---

## 3. Application Collections

### 3.1 `categories`
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `name` | `string` | Yes | 2–60 chars (e.g., `Women`, `Wallet`, `Sunglasses`, `Scarf`, `Men`, `Bag`, `Accessories`) |
| `slug` | `string` | Yes | Lowercase URL-safe slug, unique |
| `description` | `string \| null` | No | Optional category summary |
| `image` | `{ url: string, publicId: string } \| null` | No | Cloudinary image reference |
| `parentId` | `ObjectId \| null` | No | Optional parent category reference (`categories._id`) |
| `isFeatured` | `boolean` | Yes | Default `false` (controls homepage category strip) |
| `isActive` | `boolean` | Yes | Default `true` |
| `sortOrder` | `number` | Yes | Integer >= 0, default `0` |
| `createdAt` | `Date` | Yes | Timestamp |
| `updatedAt` | `Date` | Yes | Timestamp |

- **Relationships:** Self-referencing `parentId -> categories._id`; referenced by `products.categoryId`.
- **Indexes:** `{ slug: 1 }` (unique), `{ isActive: 1, sortOrder: 1 }`, `{ isFeatured: 1 }`.

---

### 3.2 `brands`
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `name` | `string` | Yes | 2–60 chars, unique |
| `slug` | `string` | Yes | Lowercase URL-safe slug, unique |
| `logo` | `{ url: string, publicId: string } \| null` | No | Cloudinary logo reference |
| `description` | `string \| null` | No | Optional brand bio |
| `isActive` | `boolean` | Yes | Default `true` |
| `createdAt` | `Date` | Yes | Timestamp |
| `updatedAt` | `Date` | Yes | Timestamp |

- **Relationships:** Referenced by `products.brandId`.
- **Indexes:** `{ slug: 1 }` (unique), `{ name: 1 }` (unique).

---

### 3.3 `products`
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `title` | `string` | Yes | 3–140 chars |
| `slug` | `string` | Yes | Lowercase URL-safe slug, unique |
| `sku` | `string` | Yes | Unique stock-keeping unit |
| `shortDescription` | `string` | Yes | Max 300 chars |
| `description` | `string` | Yes | Full product description |
| `categoryId` | `ObjectId` | Yes | Reference to `categories._id` |
| `brandId` | `ObjectId \| null` | No | Reference to `brands._id` |
| `regularPrice` | `number` | Yes | BDT (`৳`), `> 0` |
| `salePrice` | `number \| null` | No | BDT (`৳`), `>= 0` and `< regularPrice` when set |
| `images` | `Array<{ url: string, publicId: string, isPrimary: boolean }>` | Yes | Min 1 image (Cloudinary) |
| `variants` | `Array<{ name: string, options: string[] }>` | No | e.g., `[{ name: "Color", options: ["Black", "Brown"] }]` |
| `stock` | `number` | Yes | Integer `>= 0` |
| `isFeatured` | `boolean` | Yes | Default `false` |
| `isOffer` | `boolean` | Yes | Default `false` (shown in `Deals & Offers` / `Limited Offers`) |
| `isActive` | `boolean` | Yes | Default `true` |
| `averageRating` | `number` | Yes | `0`–`5`, default `0` (updated on review mutations) |
| `reviewCount` | `number` | Yes | Integer `>= 0`, default `0` |
| `createdAt` | `Date` | Yes | Timestamp |
| `updatedAt` | `Date` | Yes | Timestamp |

- **Relationships:** `categoryId -> categories._id`, `brandId -> brands._id`.
- **Indexes:**
  - `{ slug: 1 }` (unique)
  - `{ sku: 1 }` (unique)
  - `{ categoryId: 1, isActive: 1, createdAt: -1 }`
  - `{ brandId: 1, isActive: 1 }`
  - `{ isFeatured: 1, isActive: 1 }`
  - `{ isOffer: 1, isActive: 1 }`
  - `{ regularPrice: 1, salePrice: 1 }`
  - Text index: `{ title: "text", shortDescription: "text" }`

---

### 3.4 `carts`
Stores persistent carts for registered users (and optional `guestSessionId` for server-backed guest carts).

| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `userId` | `ObjectId \| null` | No | Reference to `users._id` (required for registered carts) |
| `guestSessionId` | `string \| null` | No | Optional anonymous token if synced server-side |
| `items` | `Array<CartItem>` | Yes | Default `[]` |
| `couponCode` | `string \| null` | No | Applied coupon code |
| `updatedAt` | `Date` | Yes | Timestamp |

**`CartItem` Embedded Shape:**
- `productId`: `ObjectId` (ref `products._id`, required)
- `variant`: `Record<string, string> | null` (e.g., `{ Color: "Black" }`)
- `quantity`: `number` (integer `>= 1`)
- `addedAt`: `Date`

- **Indexes:**
  - `{ userId: 1 }` (unique, partial filter `{ userId: { $type: "objectId" } }`)
  - `{ guestSessionId: 1 }` (unique, partial filter `{ guestSessionId: { $type: "string" } }`)

---

### 3.5 `orders`
Stores both **Registered Customer Orders** and **Guest Customer Orders** with immutable customer & item snapshots.

| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `orderNumber` | `string` | Yes | Unique human-readable ID (e.g., `LBD-20261204-8392`) |
| `customer` | `Object` | Yes | Snapshot of customer details (see below) |
| `customer.userId` | `ObjectId \| null` | Yes | `users._id` if registered; **`null` if guest** |
| `customer.name` | `string` | Yes | 2–80 chars |
| `customer.phone` | `string` | Yes | Valid BD mobile number (used for delivery & OTP tracking) |
| `customer.email` | `string \| null` | No | Optional for guest; email for registered |
| `customer.address` | `string` | Yes | Full delivery address (min 10 chars) |
| `isGuestOrder` | `boolean` | Yes | `false` when `customer.userId != null`; **`true` when `customer.userId == null`** |
| `items` | `Array<OrderItemSnapshot>` | Yes | Min 1 item (see below) |
| `subtotal` | `number` | Yes | Sum of `lineTotal`, `>= 0` |
| `deliveryCharge` | `number` | Yes | `>= 0` (e.g., Inside/Outside Dhaka flat rate) |
| `discount` | `number` | Yes | `>= 0`, default `0` |
| `couponCode` | `string \| null` | No | Snapshot of applied coupon |
| `totalAmount` | `number` | Yes | `subtotal + deliveryCharge - discount`, `>= 0` |
| `paymentMethod` | `"cod" \| "bkash" \| "nagad" \| "sslcommerz"` | Yes | Selected payment method |
| `paymentStatus` | `"unpaid" \| "pending" \| "paid" \| "failed" \| "refunded"` | Yes | Default `"unpaid"` (COD) or `"pending"` |
| `status` | `"pending" \| "confirmed" \| "processing" \| "shipped" \| "delivered" \| "cancelled"` | Yes | Default `"pending"` |
| `statusHistory` | `Array<{ status: string, note?: string, changedAt: Date }>` | Yes | Audit trail for order tracking |
| `createdAt` | `Date` | Yes | Timestamp |
| `updatedAt` | `Date` | Yes | Timestamp |

**`OrderItemSnapshot` Embedded Shape:**
- `productId`: `ObjectId` (ref `products._id`)
- `title`: `string` (snapshot)
- `slug`: `string` (snapshot)
- `sku`: `string` (snapshot)
- `image`: `string` (primary image URL snapshot)
- `variant`: `Record<string, string> | null`
- `unitPrice`: `number` (resolved sale/regular price at purchase time)
- `quantity`: `number` (integer `>= 1`)
- `lineTotal`: `number` (`unitPrice * quantity`)

- **Indexes:**
  - `{ orderNumber: 1 }` (unique)
  - `{ "customer.userId": 1, createdAt: -1 }`
  - `{ "customer.phone": 1, orderNumber: 1 }` (supports secure guest tracking lookup)
  - `{ status: 1, createdAt: -1 }`
  - `{ isGuestOrder: 1, createdAt: -1 }`

---

### 3.6 `order_tracking_otps` (Supporting Ephemeral Collection for Guest Order Tracking)
Prevents exposing customer PII via predictable `orderNumber` alone.

| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `orderNumber` | `string` | Yes | Target order number |
| `phone` | `string` | Yes | Normalized customer phone |
| `otpHash` | `string` | Yes | SHA-256/HMAC hash of 6-digit OTP |
| `attempts` | `number` | Yes | Failed verification counter (max 5) |
| `expiresAt` | `Date` | Yes | `now + 5 minutes` (TTL auto-delete) |
| `createdAt` | `Date` | Yes | Timestamp |

- **Indexes:** `{ expiresAt: 1 }` (`expireAfterSeconds: 0` TTL index), `{ orderNumber: 1, phone: 1 }`.

---

### 3.7 `reviews`
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `productId` | `ObjectId` | Yes | Reference to `products._id` |
| `userId` | `ObjectId` | Yes | Reference to `users._id` |
| `userName` | `string` | Yes | Snapshot of reviewer's name |
| `rating` | `number` | Yes | Integer `1` to `5` |
| `comment` | `string` | Yes | 3–1000 chars |
| `isVerifiedPurchase` | `boolean` | Yes | `true` if user has a delivered order containing `productId` |
| `createdAt` | `Date` | Yes | Timestamp |
| `updatedAt` | `Date` | Yes | Timestamp |

- **Indexes:** `{ productId: 1, createdAt: -1 }`, `{ productId: 1, userId: 1 }` (unique — one review per user per product).

---

### 3.8 `wishlists`
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `userId` | `ObjectId` | Yes | Reference to `users._id` |
| `productIds` | `ObjectId[]` | Yes | Array of `products._id`, default `[]` |
| `updatedAt` | `Date` | Yes | Timestamp |

- **Indexes:** `{ userId: 1 }` (unique).

---

### 3.9 `coupons`
| Field | Type | Required | Description / Validation |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Yes | Primary key |
| `code` | `string` | Yes | Uppercase alphanumeric (e.g., `FASHION10`), unique |
| `discountType` | `"percent" \| "fixed"` | Yes | Percentage or flat BDT |
| `discountValue` | `number` | Yes | `> 0` (if `percent`, `<= 100`) |
| `minOrderAmount` | `number` | Yes | `>= 0`, default `0` |
| `maxDiscount` | `number \| null` | No | Optional cap for percentage coupons |
| `usageLimit` | `number \| null` | No | Optional max total redemptions |
| `usedCount` | `number` | Yes | Integer `>= 0`, default `0` |
| `isActive` | `boolean` | Yes | Default `true` |
| `expiresAt` | `Date \| null` | No | Optional expiration timestamp |
| `createdAt` | `Date` | Yes | Timestamp |
| `updatedAt` | `Date` | Yes | Timestamp |

- **Indexes:** `{ code: 1 }` (unique), `{ isActive: 1, expiresAt: 1 }`.

---

## 4. Validation Strategy (No Zod / No Mongoose)
- **Application Layer:** Strict TypeScript interfaces + custom validation helper functions in `server/src/utils/validators.ts` that validate request payloads and throw `ApiError(400, ...)` on invalid input.
- **Repository Layer:** Explicit `new ObjectId(id)` checks (`ObjectId.isValid(id)`) before querying, atomic stock decrements (`{ _id, stock: { $gte: qty } }`), and MongoDB unique/TTL indexes for data integrity.
