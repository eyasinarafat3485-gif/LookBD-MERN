import { Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
import { QuantityStepper } from '../components/common/QuantityStepper.tsx';
import { useCart } from '../contexts/CartContext.tsx';
import { useUI } from '../contexts/UIContext.tsx';
import { cartService } from '../services/storeService.ts';
import { extractApiError, formatPrice } from '../utils/formatters.ts';

export function CartPage() {
  const {
    items,
    subtotal,
    couponCode,
    discountAmount,
    updateQuantity,
    removeItem,
    setCoupon,
    validateGuestCart,
  } = useCart();
  const { showToast } = useUI();
  const navigate = useNavigate();

  useEffect(() => {
    void validateGuestCart();
  }, []);

  const [codeInput, setCodeInput] = useState(couponCode || '');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await cartService.applyCoupon(codeInput.trim(), subtotal);
      setCoupon(res.code, res.discountAmount);
      showToast(`Coupon ${res.code} applied!`, 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Invalid or inactive coupon'), 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-12">
        <EmptyState
          title="Your cart is empty"
          description="Looks like you haven't added any items to your cart yet."
          action={
            <Link to="/shop">
              <Button>Browse Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const total = Math.max(0, subtotal - discountAmount);

  return (
    <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink mb-6">
        Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 divide-y divide-slate-200 border border-slate-200 rounded-[2px] bg-white">
          {items.map((item) => (
            <div
              key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}
              className="p-4 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-20 h-20 object-cover rounded border border-slate-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.slug}`}
                  className="text-base font-semibold text-ink hover:text-primary"
                >
                  {item.title}
                </Link>
                {item.variant && Object.keys(item.variant).length > 0 && (
                  <p className="text-xs text-ink-muted mt-0.5">
                    {Object.entries(item.variant)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(', ')}
                  </p>
                )}
                <p className="text-sm font-bold text-primary mt-1">
                  {formatPrice(item.unitPrice)}
                </p>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <QuantityStepper
                  value={item.quantity}
                  max={item.stock}
                  onChange={(q) => void updateQuantity(item.productId, q, item.variant)}
                />
                <span className="text-sm font-bold min-w-[75px] text-right">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => void removeItem(item.productId, item.variant)}
                  className="p-1.5 text-ink-muted hover:text-red-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-surface-soft border border-slate-200 rounded-[2px] p-5 h-fit space-y-4">
          <h2 className="text-lg font-heading font-bold text-ink">Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="flex gap-2">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Coupon code (e.g. FASHION10)"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-[2px] text-sm bg-white focus:outline-none focus:border-primary"
            />
            <Button type="submit" variant="dark" isLoading={applyingCoupon}>
              Apply
            </Button>
          </form>

          <div className="space-y-2 text-sm border-t border-slate-200 pt-3">
            <div className="flex justify-between">
              <span className="text-ink-muted">Subtotal</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({couponCode})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold border-t border-slate-200 pt-2">
              <span>Estimated Total</span>
              <span className="text-primary">{formatPrice(total)}</span>
            </div>
          </div>

          <Button className="w-full" size="lg" onClick={() => navigate('/checkout')}>
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
