import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
import { ProductGrid } from '../components/product/ProductGrid.tsx';
import { useWishlist } from '../contexts/WishlistContext.tsx';
import { useAuth } from '../hooks/useAuth.ts';

export function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { items, isLoading } = useWishlist();

  return (
    <div className="w-full mx-auto px-1 py-8">
      <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink mb-6">
        My Wishlist
      </h1>

      {!isAuthenticated ? (
        <EmptyState
          title="Sign in to view your wishlist"
          description="Log in to save your favorite products across devices."
          action={
            <Link to="/login">
              <Button>Login</Button>
            </Link>
          }
        />
      ) : (
        <ProductGrid
          products={items}
          isLoading={isLoading}
          emptyTitle="Your wishlist is empty"
          emptyDescription="Save products you love by clicking the heart icon."
        />
      )}
    </div>
  );
}
