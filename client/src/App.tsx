import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { CartProvider } from './contexts/CartContext.tsx';
import { UIProvider } from './contexts/UIContext.tsx';
import { WishlistProvider } from './contexts/WishlistContext.tsx';
import { AdminLayout } from './layouts/AdminLayout.tsx';
import { MainLayout } from './layouts/MainLayout.tsx';
import { AdminBrandsPage } from './pages/admin/AdminBrandsPage.tsx';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage.tsx';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage.tsx';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage.tsx';
import { AdminProductsPage } from './pages/admin/AdminProductsPage.tsx';
import { AdminUsersPage } from './pages/admin/AdminUsersPage.tsx';
import { AccountPage } from './pages/AccountPage.tsx';
import { CartPage } from './pages/CartPage.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { OrderSuccessPage } from './pages/OrderSuccessPage.tsx';
import { ProductDetailPage } from './pages/ProductDetailPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { TrackOrderPage } from './pages/TrackOrderPage.tsx';
import { WishlistPage } from './pages/WishlistPage.tsx';
import { AdminRoute } from './routes/AdminRoute.tsx';
import { ProtectedRoute } from './routes/ProtectedRoute.tsx';

export default function App() {
  return (
    <AuthProvider>
      <UIProvider>
        <CartProvider>
          <WishlistProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/category/:slug" element={<ShopPage />} />
                  <Route path="/offer" element={<ShopPage offersOnly />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/order-success" element={<OrderSuccessPage />} />
                  <Route path="/track-order" element={<TrackOrderPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="/my-account" element={<AccountPage />} />
                  </Route>

                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="brands" element={<AdminBrandsPage />} />
                    <Route path="orders" element={<AdminOrdersPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="coupons" element={<AdminCouponsPage />} />
                  </Route>
                </Route>
              </Routes>
            </BrowserRouter>
          </WishlistProvider>
        </CartProvider>
      </UIProvider>
    </AuthProvider>
  );
}
