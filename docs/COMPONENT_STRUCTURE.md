# LookBD — Frontend Component Structure (`COMPONENT_STRUCTURE.md`)

> **Phase:** 2.1 — Architecture Design  
> **Reference:** [REFERENCE_ANALYSIS.md](file:///d:/Ph%20html%20projects/Bussiness%20F/lookbd-mern/docs/REFERENCE_ANALYSIS.md)  
> **Styling:** Tailwind CSS configured with LookBD design tokens (`#F85606` primary, `#F8C200` accent, `Hind Siliguri` & `Anek Bangla` fonts, `1200px` container).

---

## 1. Component Directory Hierarchy

```text
client/src/
├── layouts/
│   ├── MainLayout.tsx              # AnnouncementBar + Header + <Outlet /> + Footer + SideCartDrawer + SearchModal
│   ├── AuthLayout.tsx              # Clean centered auth container inside MainLayout or standalone
│   └── AdminLayout.tsx             # Admin sidebar + topbar + <Outlet />
│
├── components/
│   ├── common/                     # Generic reusable UI primitives
│   │   ├── Button.tsx              # Primary (#F85606), Dark (#000), Outline, Loading spinner state
│   │   ├── Badge.tsx               # Sale/discount badge, order status pill
│   │   ├── Input.tsx               # Labeled input with error message
│   │   ├── Select.tsx              # Styled select dropdown
│   │   ├── Modal.tsx               # Accessible dialog wrapper
│   │   ├── Drawer.tsx              # Slide-over panel (used by SideCart, FilterDrawer, MobileMenu)
│   │   ├── Pagination.tsx          # Page numbers + prev/next controls
│   │   ├── RatingStars.tsx         # 1–5 star display & interactive selector
│   │   ├── QuantityStepper.tsx     # `-` [qty] `+` stepper
│   │   ├── Breadcrumb.tsx          # Home > Category > Product
│   │   ├── Spinner.tsx             # Inline & full-page loading indicator
│   │   └── EmptyState.tsx          # Empty cart, no products, no orders states
│   │
│   ├── layout/                     # Global storefront shell
│   │   ├── AnnouncementBar.tsx     # Top promo strip ("New Season Sale – Up to 70% OFF Use Code: FASHION10")
│   │   ├── Header.tsx              # Desktop & Mobile responsive header
│   │   ├── Navbar.tsx              # Center links (Home, Shop, Men, Women, Accessories, Deals & Offers, Track Order)
│   │   ├── MobileNavDrawer.tsx     # Hamburger slide-out menu
│   │   ├── SearchModal.tsx         # Search popup with debounced live results
│   │   └── Footer.tsx              # Brand info, Quick Links, Customer Support, Socials, SSLCommerz strip
│   │
│   ├── home/                       # Homepage sections (matching reference order)
│   │   ├── HeroSlider.tsx          # Full-width hero banner carousel with CTA
│   │   ├── CategoryCarousel.tsx    # Horizontal category strip (Women, Wallet, Sunglasses, Scarf, Men, Bag, Accessories)
│   │   ├── ProductSection.tsx      # Reusable section header + View All + product grid/carousel
│   │   ├── LimitedOfferBanner.tsx  # Promotional offer banner + discounted product grid
│   │   ├── TrustBadges.tsx         # 4-column strip (Fast delivery, Premium quality, Customer Support, Flexible Payments)
│   │   └── CustomerReviews.tsx     # Customer testimonials carousel/grid
│   │
│   ├── product/                    # Catalog & product detail components
│   │   ├── ProductCard.tsx         # 1:1 image, sale badge, title, ৳ price/range, Add to Cart (spinner)
│   │   ├── ProductGrid.tsx         # Responsive 2-col (mobile) -> 4/5-col (desktop) grid
│   │   ├── FilterDrawer.tsx        # Search input + Category checkboxes with counts + Price filter
│   │   ├── SortBar.tsx             # Result count, Filter trigger button, Sort dropdown
│   │   ├── ProductGallery.tsx      # Main image + thumbnail switcher + zoom
│   │   ├── ProductInfo.tsx         # Title, price, stock, variant selector, QuantityStepper, Add to Cart, Buy Now
│   │   ├── ProductTabs.tsx         # Description & Reviews (list + submit review form)
│   │   └── RelatedProducts.tsx     # Related items grid
│   │
│   ├── cart/                       # Cart & checkout components
│   │   ├── SideCartDrawer.tsx      # Slide-over cart with item list, remove, subtotal, Cart & Checkout links
│   │   ├── CartItemRow.tsx         # Thumbnail, title, variant, unit price, QuantityStepper, remove
│   │   ├── CartSummary.tsx         # Subtotal, coupon input (FASHION10), discount, total, Checkout CTA
│   │   ├── CheckoutForm.tsx        # Customer name, phone, email, address, delivery zone, payment method
│   │   └── OrderSummaryBox.tsx     # Line items + shipping + total breakdown on checkout
│   │
│   ├── account/                    # Customer account & order tracking
│   │   ├── AccountSidebar.tsx      # Dashboard, Orders, Profile, Logout
│   │   ├── OrderHistoryTable.tsx   # Past orders list with status badge & view link
│   │   └── OrderTrackerCard.tsx    # Order ID input + status timeline result
│   │
│   └── admin/                      # Admin dashboard components
│       ├── AdminSidebar.tsx        # Navigation for Products, Categories, Orders, Users, Coupons
│       ├── StatsCard.tsx           # KPI metric card (Revenue, Orders, Products, Customers)
│       ├── ImageUploader.tsx       # Drag/select file upload -> Cloudinary preview
│       └── DataTable.tsx           # Reusable sortable/paginated admin table
│
└── pages/
    ├── HomePage.tsx
    ├── ShopPage.tsx
    ├── CategoryPage.tsx
    ├── OfferPage.tsx
    ├── ProductDetailPage.tsx
    ├── CartPage.tsx
    ├── CheckoutPage.tsx
    ├── OrderSuccessPage.tsx
    ├── TrackOrderPage.tsx
    ├── LoginPage.tsx
    ├── RegisterPage.tsx
    ├── AccountPage.tsx
    ├── NotFoundPage.tsx
    └── admin/
        ├── AdminDashboardPage.tsx
        ├── AdminProductsPage.tsx
        ├── AdminCategoriesPage.tsx
        ├── AdminOrdersPage.tsx
        ├── AdminUsersPage.tsx
        └── AdminCouponsPage.tsx
```

---

## 2. Key Component Contracts & Data Flow

| Component | State / Context Consumed | Backend API Used |
| :--- | :--- | :--- |
| `Header` | `AuthContext`, `CartContext`, `UIContext` | — |
| `SearchModal` | `UIContext` | `GET /api/v1/products?search=...` |
| `HomePage` | Local fetch state | `GET /api/v1/categories`, `GET /api/v1/products` |
| `ShopPage` / `FilterDrawer` | URL query params (`useSearchParams`) | `GET /api/v1/products?category=...&sort=...&page=...` |
| `ProductCard` | `CartContext` (`addItem`) | `POST /api/v1/cart/items` (when logged in) |
| `ProductInfo` | `CartContext` (`addItem`), `useNavigate` (`Buy Now`) | `GET /api/v1/products/:slug` |
| `SideCartDrawer` / `CartPage` | `CartContext` | `GET/POST/PATCH/DELETE /api/v1/cart`, `POST /api/v1/cart/coupon` |
| `CheckoutPage` | `CartContext`, `AuthContext` | `POST /api/v1/orders` |
| `TrackOrderPage` | Local fetch state | `GET /api/v1/orders/track/:orderNumber` |
| `LoginPage` / `RegisterPage` | `AuthContext` | `/api/auth/sign-in/email`, `/api/auth/sign-up/email` |
| `AdminProductsPage` | `AuthContext` (admin) | `POST/PATCH/DELETE /api/v1/admin/products`, `POST /api/v1/admin/upload` |

---

## 3. Responsive Breakpoints (Tailwind CSS)

- **Mobile (`< 768px`):** Hamburger menu (`MobileNavDrawer`), 2-column product grid, full-width checkout/cart stacked layout.
- **Tablet (`768px – 1023px`):** 3-column product grid, slide-over `FilterDrawer`.
- **Desktop (`>= 1024px`):** Full horizontal `Navbar`, 4–5 column product grid, `1200px` centered container, 2-column cart & checkout layout.
