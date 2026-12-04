import { Heart, ShoppingCart, Zap } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
import { QuantityStepper } from '../components/common/QuantityStepper.tsx';
import { RatingStars } from '../components/common/RatingStars.tsx';
import { ProductGrid } from '../components/product/ProductGrid.tsx';
import { useCart } from '../contexts/CartContext.tsx';
import { useUI } from '../contexts/UIContext.tsx';
import { useWishlist } from '../contexts/WishlistContext.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { catalogService } from '../services/catalogService.ts';
import type { Product, Review } from '../types/store.types.ts';
import {
  extractApiError,
  formatPrice,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/formatters.ts';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useUI();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const p = await catalogService.getProductBySlug(slug!);
        if (cancelled) return;
        setProduct(p);
        setActiveImageIdx(0);

        const initialVariants: Record<string, string> = {};
        p.variants?.forEach((v) => {
          if (v.options.length > 0) initialVariants[v.name] = v.options[0];
        });
        setSelectedVariant(initialVariants);

        const [relRes, revRes] = await Promise.allSettled([
          catalogService.getRelatedProducts(p._id),
          catalogService.getProductReviews(p._id),
        ]);
        if (!cancelled) {
          if (relRes.status === 'fulfilled') setRelated(relRes.value);
          if (revRes.status === 'fulfilled') setReviews(revRes.value.reviews);
        }
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="w-full mx-auto px-1 py-12 text-center text-sm text-ink-muted">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="w-full mx-auto px-1 py-12">
        <EmptyState
          title="Product not found"
          description="This product may not exist yet or the catalog API is pending."
          action={
            <Link to="/shop">
              <Button>Back to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: 'https://placehold.co/800x800?text=LookBD', publicId: 'placeholder' }];
  const effectivePrice = getEffectivePrice(product.regularPrice, product.salePrice);
  const discount = getDiscountPercent(product.regularPrice, product.salePrice);
  const variantPayload =
    Object.keys(selectedVariant).length > 0 ? selectedVariant : null;

  const handleAddToCart = async (goCheckout = false) => {
    await addItem(
      {
        productId: product._id,
        slug: product.slug,
        title: product.title,
        image: images[0].url,
        unitPrice: effectivePrice,
        regularPrice: product.regularPrice,
        stock: product.stock,
        quantity,
        variant: variantPayload,
      },
      !goCheckout
    );
    if (goCheckout) {
      navigate('/checkout');
    } else {
      showToast('Added to cart', 'success');
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const created = await catalogService.submitReview(
        product._id,
        reviewRating,
        reviewComment.trim()
      );
      setReviews((prev) => [created, ...prev]);
      setReviewComment('');
      showToast('Review submitted', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Could not submit review'), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="w-full mx-auto px-1 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="aspect-square bg-surface-soft border border-slate-200 rounded-[2px] overflow-hidden mb-3">
            <img
              src={images[activeImageIdx]?.url}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={img.publicId || idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-16 h-16 border rounded-[2px] overflow-hidden shrink-0 ${
                    idx === activeImageIdx ? 'border-primary ring-1 ring-primary' : 'border-slate-200'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
            {product.title}
          </h1>

          <div className="mt-2 flex items-center gap-3 text-sm">
            <RatingStars rating={product.averageRating || 0} size="sm" />
            <span className="text-ink-muted">({reviews.length} reviews)</span>
            <span className="text-slate-300">|</span>
            <span className="text-ink-muted">SKU: {product.sku}</span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-primary">
              {formatPrice(effectivePrice)}
            </span>
            {discount > 0 && (
              <>
                <span className="text-base text-ink-muted line-through">
                  {formatPrice(product.regularPrice)}
                </span>
                <span className="bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded">
                  Save {discount}%
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm text-ink-muted leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Variants */}
          {product.variants?.map((variant) => (
            <div key={variant.name} className="mt-5">
              <label className="block text-xs font-bold uppercase text-ink mb-2">
                {variant.name}:{' '}
                <span className="text-primary">{selectedVariant[variant.name]}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {variant.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setSelectedVariant((prev) => ({ ...prev, [variant.name]: opt }))
                    }
                    className={`px-3 py-1.5 text-xs font-semibold border rounded-[2px] ${
                      selectedVariant[variant.name] === opt
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-slate-300 text-ink hover:border-ink'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quantity + Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              max={product.stock || 1}
              onChange={setQuantity}
            />
            <Button
              onClick={() => void handleAddToCart(false)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[140px]"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </Button>
            <Button
              variant="dark"
              onClick={() => void handleAddToCart(true)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[140px]"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </Button>
            <button
              type="button"
              onClick={() => void toggleWishlist(product)}
              className="p-2.5 border border-slate-300 rounded-[2px] hover:border-primary"
              aria-label="Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  isInWishlist(product._id) ? 'fill-primary text-primary' : 'text-ink-muted'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12 border-t border-slate-200 pt-6">
        <div className="flex gap-6 border-b border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'description'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Description
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'reviews'
                ? 'border-primary text-primary'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        {activeTab === 'description' ? (
          <div className="prose max-w-none text-sm text-ink-muted leading-relaxed whitespace-pre-line">
            {product.description}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-sm text-ink-muted">No reviews yet.</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="border border-slate-200 rounded p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-ink">{rev.userName}</span>
                      <RatingStars rating={rev.rating} size="sm" />
                    </div>
                    <p className="text-sm text-ink-muted">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            <div>
              {isAuthenticated ? (
                <form
                  onSubmit={handleReviewSubmit}
                  className="bg-surface-soft border border-slate-200 rounded p-5 space-y-4"
                >
                  <h3 className="text-base font-heading font-bold">Write a Review</h3>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Rating</label>
                    <RatingStars
                      rating={reviewRating}
                      size="md"
                      interactive
                      onSelect={setReviewRating}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Your Review</label>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      required
                      className="w-full p-2.5 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                  <Button type="submit" isLoading={submittingReview}>
                    Submit Review
                  </Button>
                </form>
              ) : (
                <p className="text-sm text-ink-muted">
                  Please{' '}
                  <Link to="/login" className="text-primary font-semibold underline">
                    log in
                  </Link>{' '}
                  to leave a review.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="text-xl font-heading font-bold text-ink mb-5">
            Related Products
          </h2>
          <ProductGrid products={related} />
        </div>
      )}
    </div>
  );
}
