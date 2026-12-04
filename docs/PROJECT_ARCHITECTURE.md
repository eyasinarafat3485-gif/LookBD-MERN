# LookBD — Project Architecture (`PROJECT_ARCHITECTURE.md`)

> **Phase:** 2.1 — Architecture Design  
> **Reference:** [REFERENCE_ANALYSIS.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/REFERENCE_ANALYSIS.md)  
> **Stack:** MERN + TypeScript + Native MongoDB Driver + Better Auth + Tailwind CSS + Cloudinary

---

## 1. Monorepo Structure

```text
lookbd-mern/
├── client/                     # React + TypeScript + Vite + Tailwind CSS
│   ├── public/
│   ├── src/
│   │   ├── assets/             # Static local assets (fallbacks, icons)
│   │   ├── components/         # Reusable UI & domain components (see COMPONENT_STRUCTURE.md)
│   │   ├── contexts/           # Context API + useReducer providers (Auth, Cart, UI/Filter)
│   │   ├── hooks/              # Custom hooks (useAuth, useCart, useDebounce, etc.)
│   │   ├── layouts/            # MainLayout (Header + Outlet + Footer), AdminLayout, AuthLayout
│   │   ├── pages/              # Route-level page components
│   │   ├── routes/             # React Router config, ProtectedRoute, AdminRoute
│   │   ├── services/           # Axios API client & endpoint modules
│   │   ├── types/              # Shared frontend TypeScript interfaces
│   │   ├── utils/              # Currency formatter (৳), validators, storage helpers
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css           # Tailwind directives & LookBD design tokens
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── server/                     # Node.js + Express + TypeScript REST API
│   ├── src/
│   │   ├── config/             # env.ts, db.ts (MongoClient), cloudinary.ts, auth.ts (Better Auth)
│   │   ├── routes/             # Express routers (v1 API routes)
│   │   ├── controllers/        # HTTP request/response handling & manual TS validation
│   │   ├── services/           # Business logic, pricing, stock, order/payment orchestration
│   │   ├── repositories/       # Native MongoDB Driver collection queries & aggregations
│   │   ├── middlewares/        # authMiddleware, roleMiddleware, errorHandler, uploadMiddleware
│   │   ├── types/              # Backend TypeScript interfaces & Express Request augmentation
│   │   ├── utils/              # ApiError, asyncHandler, pagination, slugify, orderNumber
│   │   ├── app.ts              # Express app setup (CORS, Better Auth handler, routes, errorHandler)
│   │   └── server.ts           # DB connection bootstrap & HTTP server listen
│   ├── package.json
│   └── tsconfig.json
│
├── docs/                       # Project documentation
│   ├── REFERENCE_ANALYSIS.md
│   ├── PROJECT_ARCHITECTURE.md
│   └── COMPONENT_STRUCTURE.md
│
├── .gitignore
└── README.md
```

---

## 2. Technology Stack & Constraints

| Layer | Approved Technologies | Prohibited (Never Install/Use) |
| :--- | :--- | :--- |
| **Frontend** | React.js, TypeScript, Tailwind CSS, React Router, Context API, `useReducer`, Axios | Redux, Redux Toolkit, Zustand, Zod |
| **Backend** | Node.js, Express.js, TypeScript, REST API | Zod |
| **Database** | MongoDB, Official Native MongoDB Node.js Driver (`mongodb`) | Mongoose, Prisma, Sequelize, TypeORM |
| **Auth** | Better Auth (`better-auth`), Better Auth MongoDB Adapter, Better Auth JWT Plugin | Custom independent JWT auth system |
| **Media** | Cloudinary (`cloudinary` SDK + `multer` memory storage) | — |

---

## 3. Frontend Architecture (`client/`)

### State Management (Context API + `useReducer`)
1. **`AuthContext` (`contexts/AuthContext.tsx`):**
   - Holds `user`, `session`, `role` (`'customer' | 'admin'`), `isAuthenticated`, `isLoading`.
   - Actions: `AUTH_START`, `AUTH_SUCCESS`, `AUTH_FAILURE`, `LOGOUT`.
   - Syncs with Better Auth session endpoints (`/api/auth/get-session`) on app mount.
2. **`CartContext` (`contexts/CartContext.tsx`):**
   - Holds `items`, `couponCode`, `discountAmount`, `isDrawerOpen`, `isLoading`.
   - Actions: `ADD_ITEM`, `REMOVE_ITEM`, `UPDATE_QTY`, `CLEAR_CART`, `APPLY_COUPON`, `TOGGLE_DRAWER`, `HYDRATE_CART`.
   - Persists guest cart in `localStorage` and syncs with `/api/v1/cart` when authenticated.
3. **`UIContext` (`contexts/UIContext.tsx`):**
   - Holds `isSearchModalOpen`, `isMobileMenuOpen`, `isFilterDrawerOpen`, `toasts`.

### API Communication (`services/`)
- `services/apiClient.ts`: Configured Axios instance with `baseURL` (`VITE_API_URL`) and `withCredentials: true` (for Better Auth HTTP-only session cookies) plus normalized error extraction.
- Feature services: `authService.ts`, `productService.ts`, `categoryService.ts`, `cartService.ts`, `orderService.ts`, `reviewService.ts`, `adminService.ts`.

### Routing (`routes/AppRoutes.tsx`)
- **Public Storefront (`MainLayout`):**
  - `/` (Home), `/shop` (Shop & Filters), `/category/:slug` (Category listing), `/offer` (Deals & Offers), `/product/:slug` (Product Detail), `/cart` (Cart), `/track-order` (Order Tracking).
- **Auth Pages (`AuthLayout` / `MainLayout`):**
  - `/login`, `/register` (or `/my-account` guest view).
- **Protected Customer Routes (`ProtectedRoute`):**
  - `/checkout`, `/my-account` (Dashboard, Orders, Profile).
- **Protected Admin Routes (`AdminRoute` -> `AdminLayout`):**
  - `/admin` (Overview), `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/users`, `/admin/coupons`.

---

## 4. Backend Architecture (`server/`)

### Strict Layered Pattern: `Route → Controller → Service → Repository`

```text
HTTP Request
   │
   ▼
Route (routes/*.routes.ts)          ──► Applies authMiddleware / roleMiddleware / uploadMiddleware
   │
   ▼
Controller (controllers/*.controller.ts) ──► Parses params/body, runs TypeScript validation, sends JSON
   │
   ▼
Service (services/*.service.ts)     ──► Business logic (discounts, stock checks, Cloudinary, order totals)
   │
   ▼
Repository (repositories/*.repo.ts) ──► Native MongoDB Driver (`db.collection(...)`, `ObjectId`, indexes)
   │
   ▼
MongoDB Database
```

### Centralized Error Handling
- `utils/ApiError.ts`: Custom error class with `statusCode`, `message`, and optional `details`.
- `utils/asyncHandler.ts`: Wraps async route handlers to forward rejections to `next(err)`.
- `middlewares/errorHandler.ts`: Express global error middleware returning consistent `{ success: false, message, errors? }` JSON responses.

### Request Validation
- Custom TypeScript type-guard and validator functions in `utils/validators.ts` (no Zod or external schema libraries).

---

## 5. Database Architecture (Native MongoDB Driver)

### Connection & Lifecycle (`config/db.ts`)
- Single `MongoClient` instance initialized on server startup.
- Exports `getDb(): Db` and `getCollection<T>(name: string): Collection<T>`.
- Ensures required indexes are created on startup (`ensureIndexes()`).

### Core Collections
1. **`user`, `session`, `account`, `verification`, `jwks`** — Managed by Better Auth MongoDB Adapter (`user` extended with `role: 'customer' | 'admin'`, `phone?: string`).
2. **`categories`** — `{ _id, name, slug, image: { url, publicId }, description, isFeatured, sortOrder, createdAt, updatedAt }`
   - Indexes: `{ slug: 1 }` (unique), `{ sortOrder: 1 }`.
3. **`products`** — `{ _id, title, slug, sku, shortDescription, description, categoryId, categorySlug, regularPrice, salePrice, images: [{ url, publicId }], variants: [{ name, options: [string] }], stock, isFeatured, isOffer, averageRating, reviewCount, createdAt, updatedAt }`
   - Indexes: `{ slug: 1 }` (unique), `{ categoryId: 1 }`, `{ isFeatured: 1 }`, `{ isOffer: 1 }`, text index on `{ title: "text", shortDescription: "text" }`.
4. **`carts`** — `{ _id, userId, items: [{ productId, title, slug, image, price, quantity, selectedVariant }], updatedAt }`
   - Indexes: `{ userId: 1 }` (unique).
5. **`orders`** — `{ _id, orderNumber, userId?, customer: { name, phone, email, address, city, zone }, items: [...], subtotal, shippingCost, discountAmount, couponCode?, totalAmount, paymentMethod: 'cod' | 'bkash' | 'nagad' | 'sslcommerz', paymentStatus, orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled', createdAt, updatedAt }`
   - Indexes: `{ orderNumber: 1 }` (unique), `{ userId: 1, createdAt: -1 }`, `{ orderStatus: 1 }`.
6. **`reviews`** — `{ _id, productId, userId, userName, rating (1-5), comment, createdAt }`
   - Indexes: `{ productId: 1, createdAt: -1 }`.
7. **`coupons`** — `{ _id, code, discountType: 'percent' | 'fixed', discountValue, minOrderAmount, maxDiscount?, isActive, expiresAt }`
   - Indexes: `{ code: 1 }` (unique).

---

## 6. Authentication & Authorization (Better Auth)

- **Mounting:** Better Auth Node handler mounted in `app.ts` at `/api/auth/*` **before** `express.json()` so Better Auth handles its own body parsing.
- **Adapter:** `mongodbAdapter(db)` using the active native `Db` instance.
- **Features:**
  - Email & Password sign-up / sign-in.
  - Optional Google OAuth provider (env-gated).
  - Better Auth `jwt()` plugin for token issuance where bearer JWT verification is needed.
  - `role` field (`'customer'` default, `'admin'` for store managers).
- **Middlewares:**
  - `requireAuth`: Verifies session via `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })` (or JWT when bearer token is used) and attaches `req.user`.
  - `requireRole('admin')`: Rejects non-admin users with `403 Forbidden`.
- *(Note: Exact Better Auth API signatures will be verified against official Better Auth docs before Phase 3 implementation.)*

---

## 7. REST API Endpoints (`/api/v1`)

| Module | Endpoints | Auth |
| :--- | :--- | :--- |
| **Auth** | `/api/auth/*` (Better Auth: sign-up, sign-in, sign-out, get-session, token) | Public / Session |
| **Categories** | `GET /categories`, `GET /categories/:slug` | Public |
| **Products** | `GET /products` (search, category, price, sort, pagination), `GET /products/:slug`, `GET /products/:id/related` | Public |
| **Reviews** | `GET /products/:id/reviews`, `POST /products/:id/reviews` | Public / Customer |
| **Cart** | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:itemId`, `DELETE /cart/items/:itemId`, `POST /cart/coupon` | Customer |
| **Orders** | `POST /orders`, `GET /orders/my`, `GET /orders/:id`, `GET /orders/track/:orderNumber` | Public (track) / Customer |
| **Admin** | `CRUD /admin/products`, `CRUD /admin/categories`, `GET/PATCH /admin/orders`, `GET/PATCH /admin/users`, `CRUD /admin/coupons`, `POST /admin/upload` (Cloudinary) | Admin |

---

## 8. Cloudinary Image Pipeline

- Images are uploaded via `multipart/form-data` using `multer` (memory storage) -> `uploadMiddleware` -> `cloudinaryService.uploadImage(buffer, folder)` -> returns `{ url, publicId }` stored in MongoDB.
- Deleting a product or category image invokes `cloudinaryService.deleteImage(publicId)`.
