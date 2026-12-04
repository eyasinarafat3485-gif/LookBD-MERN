import { Heart, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext.tsx';
import { useUI } from '../../contexts/UIContext.tsx';
import { useWishlist } from '../../contexts/WishlistContext.tsx';
import type { Product } from '../../types/store.types.ts';
import {
  formatPrice,
  getDiscountPercent,
  getEffectivePrice,
} from '../../utils/formatters.ts';
import { Button } from '../common/Button.tsx';
import { RatingStars } from '../common/RatingStars.tsx';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useUI();
  const [adding, setAdding] = useState(false);

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    'https://placehold.co/600x600?text=LookBD';
  const effectivePrice = getEffectivePrice(product.regularPrice, product.salePrice);
  const discount = getDiscountPercent(product.regularPrice, product.salePrice);
  const wishlisted = isInWishlist(product._id);

  const handleAddToCart = async () => {
    if (product.stock <= 0) return;
    setAdding(true);
    try {
      await addItem({
        productId: product._id,
        slug: product.slug,
        title: product.title,
        image: primaryImage,
        unitPrice: effectivePrice,
        regularPrice: product.regularPrice,
        stock: product.stock,
        quantity: 1,
        variant: null,
      });
      showToast(`Added "${product.title}" to cart`, 'success');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group bg-white border border-slate-200 rounded-[2px] overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="relative aspect-square bg-surface-soft overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>

        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-[2px]">
            {discount}% OFF
          </span>
        )}

        {product.stock <= 0 && (
          <span className="absolute top-2.5 right-10 bg-black text-white text-[11px] font-semibold px-2 py-0.5 rounded-[2px]">
            Out of Stock
          </span>
        )}

        <button
          type="button"
          onClick={() => void toggleWishlist(product)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-sm"
          aria-label="Toggle wishlist"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? 'fill-primary text-primary' : 'text-ink-muted'
            }`}
          />
        </button>
      </div>

      <div className="p-3.5 flex-1 flex flex-col text-center">
        <Link
          to={`/product/${product.slug}`}
          className="text-sm font-semibold text-ink hover:text-primary line-clamp-2 min-h-[2.5rem]"
        >
          {product.title}
        </Link>

        <div className="mt-1.5 flex items-center justify-center gap-1.5">
          <RatingStars rating={product.averageRating || 0} size="sm" />
          <span className="text-[11px] text-ink-muted">({product.reviewCount || 0})</span>
        </div>

        <div className="mt-2 flex items-baseline justify-center gap-2">
          {discount > 0 && (
            <span className="text-xs text-ink-muted line-through">
              {formatPrice(product.regularPrice)}
            </span>
          )}
          <span className="text-base font-bold text-ink">
            {formatPrice(effectivePrice)}
          </span>
        </div>

        <div className="mt-auto pt-3">
          <Button
            onClick={() => void handleAddToCart()}
            isLoading={adding}
            disabled={product.stock <= 0}
            className="w-full"
            size="sm"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </div>
      </div>
    </article>
  );
}
