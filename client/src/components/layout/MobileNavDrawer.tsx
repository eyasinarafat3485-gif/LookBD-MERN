import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.ts';
import { useUI } from '../../contexts/UIContext.tsx';
import { Drawer } from '../common/Drawer.tsx';

const MOBILE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/category/men', label: 'Men' },
  { to: '/category/women', label: 'Women' },
  { to: '/category/accessories', label: 'Accessories' },
  { to: '/offer', label: 'Deals & Offers' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/cart', label: 'Shopping Cart' },
];

export function MobileNavDrawer() {
  const { isMobileMenuOpen, setMobileMenuOpen } = useUI();
  const { isAuthenticated, user } = useAuth();

  return (
    <Drawer
      isOpen={isMobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
      title="Menu"
      position="left"
    >
      <nav className="p-4 space-y-1">
        {MOBILE_LINKS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded text-sm font-semibold text-ink hover:bg-surface-soft hover:text-primary"
          >
            {item.label}
          </Link>
        ))}
        <div className="pt-4 mt-4 border-t border-slate-200 space-y-1">
          {isAuthenticated ? (
            <>
              <Link
                to="/my-account"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded text-sm font-semibold text-primary"
              >
                My Account ({user?.name})
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 rounded text-sm font-semibold text-ink"
                >
                  Admin Dashboard
                </Link>
              )}
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded text-sm font-semibold text-ink hover:text-primary"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded text-sm font-semibold text-ink hover:text-primary"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </Drawer>
  );
}
