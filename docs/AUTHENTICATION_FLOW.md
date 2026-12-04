# LookBD — Authentication & Authorization Flow (`AUTHENTICATION_FLOW.md`)

> **Phase:** 2.3 — API & Authentication Architecture  
> **Primary Auth:** Better Auth (`better-auth`) + MongoDB Adapter + Better Auth JWT Plugin  
> **Verified Against:** Official Better Auth Express, MongoDB Adapter, and JWT Plugin documentation.

---

## 1. Better Auth Server Configuration (`server/src/config/auth.ts`)

1. **ESM Requirement:** `server/package.json` uses `"type": "module"` as required by Better Auth.
2. **MongoDB Adapter:**
   - Uses the active native `Db` instance from `config/db.ts` via `mongodbAdapter(db)` (or `mongodbAdapter(db, { client })` when running on a MongoDB replica set / Atlas).
   - Configures `user: { modelName: "users", additionalFields: { ... } }` so Better Auth writes directly to the `users` collection.
3. **Additional User Fields:**
   - `role`: `{ type: "string", defaultValue: "user", input: false }` — **`input: false` prevents users from passing `role: "admin"` during public registration**.
   - `phone`: `{ type: "string", required: false }`
   - `defaultAddress`: `{ type: "string", required: false }`
   - `isActive`: `{ type: "boolean", defaultValue: true, input: false }`
4. **Auth Methods:**
   - `emailAndPassword: { enabled: true }`
   - Optional Google OAuth (`socialProviders.google`) enabled when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
5. **JWT Plugin:**
   - `plugins: [jwt()]` from `better-auth/plugins` — exposes `/api/auth/token` and `/api/auth/jwks` so no second custom JWT system is created.

---

## 2. Express Integration (`server/src/app.ts`)

1. **CORS:** Configured before Better Auth with `origin: env.CLIENT_URL` and `credentials: true`.
2. **Mount Better Auth Handler BEFORE `express.json()`:**
   ```ts
   app.all("/api/auth/*", toNodeHandler(auth)); // "/api/auth/*splat" if Express v5
   app.use(express.json());
   ```
   *(Mounting `express.json()` before `toNodeHandler(auth)` would consume the request stream and hang auth requests.)*

---

## 3. Registration, Login, Logout & Session Flows

### Registration (`POST /api/auth/sign-up/email`)
1. User submits `name`, `email`, `password` on `/register`.
2. Better Auth hashes password, creates user in `users` with `role: "user"` (server-enforced), creates session, and sets HTTP-only session cookie.
3. Frontend `AuthContext` updates state -> triggers guest cart merge (`POST /api/v1/cart/merge`) if local guest items exist -> redirects to `/my-account` or `/checkout`.

### Login (`POST /api/auth/sign-in/email`)
1. User submits `email`, `password`, `rememberMe` on `/login` (or `/my-account`).
2. Better Auth verifies credentials and sets HTTP-only session cookie.
3. Frontend `AuthContext` hydrates `user` + `role` -> merges guest cart -> redirects to intended route (`location.state.from` or `/my-account`).

### Logout (`POST /api/auth/sign-out`)
1. Frontend calls `authClient.signOut()`.
2. Better Auth invalidates the session in MongoDB `session` collection and clears cookie.
3. Frontend dispatches `LOGOUT` in `AuthContext` and clears user-specific state (`CartContext`, `Wishlist`).

### Session Hydration (`GET /api/auth/get-session`)
- On app mount, `AuthContext` calls `authClient.getSession()` (with `credentials: true`).
- If valid session exists, dispatches `AUTH_SUCCESS` with `{ user, session, role }`; otherwise marks `isAuthenticated: false`.

### Optional JWT Issuance (`jwtClient()`)
- When Bearer token auth is needed (e.g., Postman testing or stateless API calls), `authClient.token()` fetches a short-lived JWT signed by Better Auth's JWKS keys from `/api/auth/token`.

---

## 4. Backend Verification & Role-Based Authorization

### `authMiddleware.ts`
- **`requireAuth`:**
  1. First checks session cookie via `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })`.
  2. If no cookie session and an `Authorization: Bearer <token>` header is present, verifies the Better Auth JWT against the local `/api/auth/jwks` keyset using `jose` (`jwtVerify` + `createRemoteJWKSet`).
  3. Checks `user.isActive !== false`.
  4. Attaches `req.user = { id, email, name, role }` or throws `401 Unauthorized`.
- **`optionalAuth`:**
  - Same check, but proceeds with `req.user = null` when unauthenticated (used for `POST /api/v1/orders` Guest Checkout).
- **`requireRole(...allowedRoles)`:**
  - Checks `req.user && allowedRoles.includes(req.user.role)`. Throws `403 Forbidden` otherwise.

---

## 5. Frontend Protected Routes

- **`ProtectedRoute`:** Redirects unauthenticated visitors to `/login` (preserving `from` location). Allows `"user"` and `"admin"`.
- **`AdminRoute`:** Redirects unauthenticated visitors to `/login`; redirects authenticated `"user"` accounts to `/` with an unauthorized notice. Allows only `role === "admin"`.
- **Guest Routes (`/checkout`, `/cart`, `/track-order`):** Never wrapped in `ProtectedRoute` so Guest Customers can shop and checkout without logging in.
