# LookBD — Reference Site Analysis (`https://lookbd.borbila.net/`)

> **Source:** Non-browser inspection of live HTML and CSS from `https://lookbd.borbila.net/` (WordPress + WooCommerce + Elementor + `Look Bd` / Borbila Child Theme).  
> **Scope:** UI/UX structure, design tokens, components, e-commerce flows, and explicitly noted unverified visual/dynamic details.

---

## 1. UI/UX Design System

### Color Palette (Verified from Elementor Kit & CSS)
- **Primary Brand Accent:** `#F85606` (Vibrant Orange; hover/darker variant observed: `#DD4F08`, soft tints: `#F856061C`, `#F856066E`)
- **Secondary Accent / Highlight:** `#F8C200` (Amber/Yellow)
- **Surface / Background:** `#FFFFFF` (White), soft surface `#F7FBF8` (from child theme `--borbila-surface-soft`)
- **Text / Ink:** `#000000` (Black accent/headings), `#0E1B12` (Dark ink), `#556B5D` (Muted text), `#FFFFFF` (Text on primary/dark buttons & dark/orange surfaces)
- **Borders & Shadows:** Subtle hairline borders (`rgba(15, 23, 42, 0.08)`), soft shadows (`rgba(15, 23, 42, 0.04)`), dark button shadow (`0 6px 16px rgba(0, 0, 0, 0.18)`)

### Typography
- **Primary / Body / `h1`, `h2`, `h4`:** `Hind Siliguri`, Sans-serif (base primary size `15px`, weight `600` for primary, `400` secondary/text, `500` accent)
- **Secondary Headings (`h3`, `h5`, `h6`):** `Anek Bangla`, Sans-serif
- **Additional Loaded Font:** `Poppins`
- **Account / Display Headings:** Bold (`800`), tight tracking (`-0.02em`), responsive `clamp(1.65rem, 2.6vw, 2.45rem)`

### Shape & Layout Tokens
- **Content Max Width:** `1200px` wide container (`--wp--style--global--wide-size: 1200px`), `800px` narrow content (`--wp--style--global--content-size: 800px`)
- **Spacing Scale:** `24px` block gap (`--wp--style--block-gap`)
- **Border Radius:** Global buttons `2px` (`border-radius: 2px`), account/custom cards `10px`–`14px`
- **Currency Format:** Bangladeshi Taka (`৳`, HTML entity `&#2547;`), e.g., `300 ৳`, `450 ৳ – 700 ৳`

---

## 2. Page Structure

### Global Header & Navigation
1. **Top Announcement Bar:** `"New Season Sale – Up to 70% OFF Use Code: FASHION10"`
2. **Main Header:**
   - **Left:** Site Logo (`Look BD`)
   - **Center Navigation:** `Home` (`/`), `Shop` (`/shop/`), `Men` (`/product-category/men/`), `Women` (`/product-category/women/`), `Accessories` (`/product-category/accessories/`), `Deals & Offers` (`/offer/`), `Track Order` (`/track-order/`)
   - **Right Actions:**
     - Search popup trigger icon
     - Account link (`/my-account/`)
     - Side-cart drawer trigger showing total (`0 ৳`) + item count bubble (`0`) + `Cart` label
   - **Mobile Header:** Separate mobile layout with hamburger menu toggle, centered/left logo, and side-cart trigger.

### Homepage (`/`)
1. **Hero Section / Carousel:** Full-width promotional banner/slider.
2. **Category Strip / Carousel:** `Women`, `Wallet`, `Sunglasses`, `Scarf`, `Men`, `Bag`, `Accessories` (with category images and headings).
3. **Featured Products:** Product loop carousel/grid (e.g., *Winter Warm Fashion Scarf*, *Slim Card Holder Wallet*, *UV Protection Sunglasses*, *Classic Black Sunglasses*, *Stylish Women Handbag*).
4. **Limited Offers Section:** Promotional banner (`Blue-White-Minimalist-9.9-Super-Sale...`) paired with discounted/offer products.
5. **Recent Products:** Product grid displaying latest catalog items (10 products observed).
6. **Value Propositions / Trust Badges (4 items):** `Fast delivery`, `Premium quality`, `Customer Support`, `Flexible Payments`.
7. **Customer Reviews:** Testimonial carousel/cards with customer portraits and quotes.

### Global Footer
- **Brand Column:** Logo, short store description, phone number (`+88 01793-023820`).
- **Quick Links:** `Home`, `Shop`, `Offers`, `About Us`, `Privacy Policy`.
- **Customer Support:** `My Account`, `Contact Us`, `Track Order`, `Return Policy`, `Terms & Conditions`.
- **Stay Connected:** Social links (`Facebook`, `Twitter`, `Youtube`, `Instagram`), `Popular Searches`.
- **Payment Banner & Copyright:** `paywith_ssl.png` (SSLCommerz payment methods strip), `© 2026 LookBD` / `Design by borbila`.

### Other Key Pages
- **Shop (`/shop/`):** Page title `Shop`, `Filter Products` drawer/panel (Search input + Category checkboxes with counts, e.g. `Accessories (10)`, `Men (9)`, `Women (5)`, `Bag (3)`), product grid.
- **Deals & Offers (`/offer/`):** Page title `Deals & Offers`, grid of promotional/discounted products.
- **Product Detail (`/product/<slug>/`):** Breadcrumb/category context, product image gallery, product title, price (or price range), quantity stepper (`-` / `+`), `Add to Cart` button, `Buy Now` button, `Description` and `Reviews` tabs, `Related Products` section.
- **Cart (`/cart/`) & Side-Cart Drawer:** Slide-over side cart (`elementor-menu-cart--cart-type-side-cart`) with remove button and item count bubble, plus dedicated `/cart/` page.
- **Checkout (`/checkout/`):** Redirects to `/cart/` when cart is empty (standard WooCommerce behavior).
- **My Account (`/my-account/`):** Login form (`username`, `password`, `rememberme`) + custom Borbila account dashboard styling when authenticated.
- **Track Order (`/track-order/`):** `"Track Your Order"` heading, subtitle `"Enter your order ID to see the latest update instantly."`, `Order ID` input, `Track Now` button.

---

## 3. Reusable Components
- **AnnouncementBar:** Top promo banner with dismiss/static display.
- **Navbar + MobileDrawer:** Responsive navigation with search modal trigger, account link, and cart badge.
- **SideCartDrawer:** Slide-over cart with item list, quantity/remove controls, subtotal, and checkout/view-cart CTAs.
- **ProductCard:** Square `1:1` product image, sale badge (`borbila` sale badge shortcode), product title, price / price range (`৳`), AJAX `Add to Cart` button with loading spinner (`is-loading`).
- **CategoryCard:** Category thumbnail + title linking to `/shop?category=<slug>`.
- **FilterDrawer / Sidebar:** Product search + category filter checkboxes.
- **QuantityStepper:** `-` / `+` numeric control used on product detail and cart.
- **ReviewCard / TrustBadge:** Homepage testimonial card and 4-column feature strip.

---

## 4. E-Commerce User Flows
1. **Browse & Filter:** Homepage -> Category / Shop -> Filter by search or category -> View Product.
2. **Purchase (Quick & Standard):**
   - *Standard:* Product Card or Detail -> `Add to Cart` -> Side Cart opens / `/cart/` -> `/checkout/`.
   - *Direct:* Product Detail -> `Buy Now` -> Direct checkout flow.
3. **Authentication:** `/my-account/` -> Login / Register -> Account Dashboard (orders, profile, logout).
4. **Order Tracking:** `/track-order/` -> Enter Order ID -> View live order status.

---

## 5. Responsive Behavior (Observed from CSS)
- Elementor responsive breakpoints + WooCommerce smallscreen stylesheet (`woocommerce-smallscreen.css`).
- Desktop nav menu collapses into a mobile burger menu (`elementor-nav-menu--dropdown-mobile`) with a dedicated mobile header layout (logo + cart + menu icon).
- Responsive fluid headings using `clamp(...)`.

---

## 6. Observed Functionality
- AJAX Add-to-Cart with custom loading spinner (`is-loading` state).
- Side-cart drawer with item count bubble and remove item action.
- Search popup modal.
- Product reviews tab (`Reviews (0)` with 1–5 star rating options).
- Order tracking by Order ID (`/track-order/`).
- Deals & Offers dedicated listing (`/offer/`).

---

## 7. Unverified Details & Limitations (Screenshots Needed)
Because Chrome remote debugging was unavailable, the following visual and dynamic states could **not** be verified from static HTML/CSS alone:
1. **Checkout Page UI (`/checkout/`):** Redirected to `/cart/` because the cart was empty; shipping options (e.g., Inside/Outside Dhaka), exact billing fields, and payment methods (COD, bKash/Nagad/SSLCommerz) are unverified.
2. **Cart Page (`/cart/`) with Items & Side-Cart Drawer Open State:** Layout of cart line items, coupon input (`FASHION10`), and totals table.
3. **Product Detail Variations:** Whether any variable products (e.g., *Winter Warm Fashion Scarf*) use color/size swatches or dropdowns, and exact gallery thumbnail layout.
4. **Homepage Visual Composition:** Exact hero slide visuals/overlays, spacing between sections, product card hover effects, and testimonial carousel layout.
5. **Shop Filter Drawer & Pagination:** Visual appearance of the `Filter Products` panel when opened, and whether sorting/pagination appear dynamically.
6. **My Account Dashboard & Registration Form:** Whether registration is a tab/toggle on `/my-account/` and the exact layout of the logged-in dashboard.

### Recommended Screenshots to Confirm Exact UI
If you want pixel-close accuracy for those states, please share screenshots of:
1. **Homepage** (full-page or top-to-bottom sections)
2. **Shop page** with `Filter Products` open
3. **Product Detail page** (specifically a variable product if any)
4. **Side-Cart drawer** (with at least 1 item) & **Checkout page** (with at least 1 item)
5. **My Account** (Login/Register view) & **Track Order** result state
