import { MessageCircle, Search, ShoppingCart, Zap } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
import { Modal } from '../components/common/Modal.tsx';
import { QuantityStepper } from '../components/common/QuantityStepper.tsx';
import { RatingStars } from '../components/common/RatingStars.tsx';
import { ProductGrid } from '../components/product/ProductGrid.tsx';
import { useCart } from '../contexts/CartContext.tsx';
import { useUI } from '../contexts/UIContext.tsx';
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
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useUI();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerEmail, setReviewerEmail] = useState('');
  const [saveReviewerInfo, setSaveReviewerInfo] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (user) {
      setReviewerName(user.name || '');
      setReviewerEmail(user.email || '');
      return;
    }
    try {
      const saved = localStorage.getItem('lookbd_reviewer_info');
      if (saved) {
        const parsed = JSON.parse(saved) as { name?: string; email?: string };
        if (parsed.name) setReviewerName(parsed.name);
        if (parsed.email) setReviewerEmail(parsed.email);
        setSaveReviewerInfo(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [user]);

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
          catalogService.getRelatedProducts(p._id, 5),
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
      <div className="max-w-[1140px] w-full mx-auto px-3 sm:px-4 py-12 text-center text-sm text-ink-muted">
        Loading product details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1140px] w-full mx-auto px-3 sm:px-4 py-12">
        <EmptyState
          title="Product not found"
          description="This product may not exist or is currently unavailable."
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
  const whatsappText = encodeURIComponent(
    `Hello LookBD, I want to order "${product.title}" (${formatPrice(effectivePrice)}) - ${window.location.href}`
  );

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
        reviewComment.trim(),
        isAuthenticated ? undefined : reviewerName.trim(),
        isAuthenticated ? undefined : reviewerEmail.trim()
      );
      if (!isAuthenticated) {
        if (saveReviewerInfo) {
          try {
            localStorage.setItem(
              'lookbd_reviewer_info',
              JSON.stringify({
                name: reviewerName.trim(),
                email: reviewerEmail.trim(),
              })
            );
          } catch {
            // ignore
          }
        } else {
          localStorage.removeItem('lookbd_reviewer_info');
        }
      }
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
    <div className="max-w-[1140px] w-full mx-auto px-3 sm:px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-xs text-ink-muted mb-5 flex items-center gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-primary">
          Home
        </Link>
        <span>/</span>
        {product.category ? (
          <>
            <Link
              to={`/category/${product.category.slug}`}
              className="hover:text-primary"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        ) : null}
        <span className="text-ink font-medium">{product.title}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,520px)_1fr] gap-8 lg:gap-10 items-start">
        {/* Left Gallery Box */}
        <div className="relative w-full max-w-[520px] border border-slate-300 bg-white p-4">
          {discount > 0 && (
            <span className="absolute top-3 left-3 z-10 bg-primary text-white text-[11px] font-bold px-2.5 py-1 rounded-[2px]">
              {discount}% OFF
            </span>
          )}

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-ink hover:text-primary shadow-sm"
            aria-label="Zoom image"
          >
            <Search className="w-4 h-4" />
          </button>

          {images.length > 1 && (
            <div className="flex gap-2 mb-3 pl-16">
              {images.map((img, idx) => (
                <button
                  key={img.publicId || idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-14 h-14 border rounded-[2px] overflow-hidden shrink-0 ${idx === activeImageIdx
                    ? 'border-primary ring-1 ring-primary'
                    : 'border-slate-200'
                    }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="aspect-square bg-white overflow-hidden flex items-center justify-center">
            <img
              src={images[activeImageIdx]?.url}
              alt={product.title}
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Right Info Box */}
        <div className="space-y-4">
          {/* Stock Pill */}
          <div>
            <span
              className={`inline-block text-xs font-semibold px-3 py-1 rounded-[2px] ${product.stock > 0
                ? 'bg-[#FDF2EC] text-primary'
                : 'bg-red-50 text-red-700'
                }`}
            >
              {product.stock > 0 ? `${product.stock} In stock` : 'Out of stock'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
            {product.title}
          </h1>

          {/* Price */}
          <div className="flex items-baseline gap-2.5">
            {discount > 0 && (
              <span className="text-lg text-ink-muted line-through">
                {formatPrice(product.regularPrice)}
              </span>
            )}
            <span className="text-2xl font-extrabold text-primary">
              {formatPrice(effectivePrice)}
            </span>
          </div>

          {/* Short Description */}
          <p className="text-sm text-ink-muted leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Variants */}
          {product.variants?.map((variant) => (
            <div key={variant.name} className="pt-1">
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
                    className={`px-3 py-1.5 text-xs font-semibold border rounded-[2px] ${selectedVariant[variant.name] === opt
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

          {/* Quantity + Buy Now + Add to Cart */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              max={product.stock || 1}
              onChange={setQuantity}
            />
            <Button
              variant="dark"
              onClick={() => void handleAddToCart(true)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[130px]"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </Button>
            <Button
              onClick={() => void handleAddToCart(false)}
              disabled={product.stock <= 0}
              className="flex-1 min-w-[130px]"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </Button>
          </div>

          {/* Order On WhatsApp */}
          <a
            href={`https://wa.me/8801793023820?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm py-3 px-4 rounded-[2px] flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Order On WhatsApp
          </a>

          {/* Metadata Table */}
          <div className="pt-3 border-t border-slate-200 text-xs space-y-2 text-ink-muted">
            <div className="flex gap-4">
              <span className="font-bold text-ink w-20 shrink-0">SKU:</span>
              <span>{product.sku}</span>
            </div>
            {product.category && (
              <div className="flex gap-4">
                <span className="font-bold text-ink w-20 shrink-0">Categories:</span>
                <Link
                  to={`/category/${product.category.slug}`}
                  className="hover:text-primary"
                >
                  {product.category.name}
                </Link>
              </div>
            )}
            {product.brand && (
              <div className="flex gap-4">
                <span className="font-bold text-ink w-20 shrink-0">Brand:</span>
                <span>{product.brand.name}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Description & Reviews Tabs */}
      <div className="mt-12">
        <div className="flex border-b border-slate-300">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`px-5 py-2.5 text-sm font-bold border border-b-0 rounded-t-[2px] transition-colors ${activeTab === 'description'
              ? 'bg-white border-slate-300 text-primary -mb-px'
              : 'bg-transparent border-transparent text-ink hover:text-primary'
              }`}
          >
            Description
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-5 py-2.5 text-sm font-bold border border-b-0 rounded-t-[2px] transition-colors ${activeTab === 'reviews'
              ? 'bg-white border-slate-300 text-primary -mb-px'
              : 'bg-transparent border-transparent text-ink hover:text-primary'
              }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div className="py-6">
          {activeTab === 'description' ? (
            <div>
              <h2 className="text-xl font-heading font-bold text-ink mb-3">
                Description
              </h2>
              <div className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl">
              <h2 className="text-xl font-heading font-bold text-ink">Reviews</h2>

              {reviews.length === 0 ? (
                <p className="text-sm text-ink-muted">There are no reviews yet.</p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="border border-slate-200 rounded-[2px] p-4 bg-white"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-ink">
                          {rev.userName}
                        </span>
                        <RatingStars rating={rev.rating} size="sm" />
                      </div>
                      <p className="text-sm text-ink-muted">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              <form
                onSubmit={handleReviewSubmit}
                className="pt-2 space-y-4"
              >
                <div className="text-xs text-ink space-y-0.5">
                  <p className="font-medium">
                    {reviews.length === 0
                      ? `Be the first to review “${product.title}”`
                      : `Add a review for “${product.title}”`}
                  </p>
                  {!isAuthenticated && (
                    <p className="text-ink-muted">
                      Your email address will not be published. Required fields are marked{' '}
                      <span className="text-red-600">*</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Your rating <span className="text-red-600">*</span>
                  </label>
                  <RatingStars
                    rating={reviewRating}
                    size="md"
                    interactive
                    onSelect={setReviewRating}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">
                    Your review <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={4}
                    required
                    className="w-full p-2.5 border border-black rounded-[2px] text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                {!isAuthenticated && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1.5">
                        Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        className="w-full px-3 py-2 border border-black rounded-[2px] text-sm focus:outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1.5">
                        Email <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={reviewerEmail}
                        onChange={(e) => setReviewerEmail(e.target.value)}
                        className="w-full px-3 py-2 border border-black rounded-[2px] text-sm focus:outline-none focus:border-primary"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveReviewerInfo}
                        onChange={(e) => setSaveReviewerInfo(e.target.checked)}
                        className="accent-primary"
                      />
                      <span>
                        Save my name, email, and website in this browser for the next time I comment.
                      </span>
                    </label>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-slate-200 hover:bg-primary hover:text-white text-ink font-semibold text-xs px-5 py-2.5 rounded-[2px] transition-colors disabled:opacity-60"
                >
                  {submittingReview ? 'Submitting...' : 'Submit'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-10">
          <div className="bg-[#FDF2EC] px-4 py-2.5 mb-4 flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-heading font-bold text-ink">
              Related Products
            </h2>
            <Link
              to="/shop"
              className="bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase px-3.5 py-1.5 rounded-[2px]"
            >
              See More
            </Link>
          </div>
          <ProductGrid products={related} columns={5} />
        </div>
      )}

      {/* Image Zoom Modal */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.title}
      >
        <img
          src={images[activeImageIdx]?.url}
          alt={product.title}
          className="w-full max-h-[75vh] object-contain mx-auto"
        />
      </Modal>
    </div>
  );
}
