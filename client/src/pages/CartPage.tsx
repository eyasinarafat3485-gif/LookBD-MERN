import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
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
      <div className="w-full mx-auto px-1 sm:px-4 py-12">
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
    <div className="w-full bg-white">
      {/* Top Banner Header (Matches image) */}
      <div className="w-full bg-[#FDF2EC] border-t-4 border-orange-100 py-7 text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-black">
          Cart
        </h1>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Product Table + Coupon Box */}
          <div className="lg:col-span-8 space-y-6">
            {/* Cart Table Box */}
            <div className="border border-gray-200 rounded-md bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="text-sm font-bold text-black">
                    <th className="py-5 pl-6 pr-2 w-12"></th>
                    <th className="py-5 px-3 w-24"></th>
                    <th className="py-5 px-4">Product</th>
                    <th className="py-5 px-4">Price</th>
                    <th className="py-5 px-4">Quantity</th>
                    <th className="py-5 px-6">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((item) => (
                    <tr
                      key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}
                      className="text-sm"
                    >
                      {/* Remove Icon (X) */}
                      <td className="py-5 pl-6 pr-2">
                        <button
                          type="button"
                          onClick={() => void removeItem(item.productId, item.variant)}
                          className="text-black hover:text-red-600 transition-colors font-bold"
                          aria-label="Remove item"
                        >
                          <X className="w-4 h-4 stroke-[3]" />
                        </button>
                      </td>

                      {/* Product Image */}
                      <td className="py-5 px-3">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-16 h-16 object-contain"
                        />
                      </td>

                      {/* Product Title & Variant */}
                      <td className="py-5 px-4">
                        <Link
                          to={`/product/${item.slug}`}
                          className="text-[#FF5A00] hover:underline font-medium"
                        >
                          {item.title}
                        </Link>
                        {item.variant && Object.keys(item.variant).length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">
                            {Object.entries(item.variant)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(', ')}
                          </p>
                        )}
                      </td>

                      {/* Unit Price */}
                      <td className="py-5 px-4 font-bold text-black">
                        {formatPrice(item.unitPrice)}
                      </td>

                      {/* Quantity Number Input */}
                      <td className="py-5 px-4">
                        <input
                          type="number"
                          min={1}
                          max={item.stock}
                          value={item.quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val) && val >= 1 && val <= item.stock) {
                              void updateQuantity(item.productId, val, item.variant);
                            }
                          }}
                          className="w-16 px-2.5 py-1.5 border border-gray-300 rounded-[3px] text-sm text-black focus:outline-none focus:border-[#FF5A00]"
                        />
                      </td>

                      {/* Item Subtotal */}
                      <td className="py-5 px-6 font-bold text-black">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Separate Coupon Box (Below Table) */}
            <div className="border border-gray-200 rounded-md bg-white p-5">
              <form
                onSubmit={handleApplyCoupon}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4"
              >
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Coupon code"
                  className="flex-1 max-w-md px-4 py-2.5 border border-gray-400 rounded-[3px] text-sm bg-white focus:outline-none focus:border-[#FF5A00]"
                />
                <button
                  type="submit"
                  disabled={applyingCoupon}
                  className="px-10 py-2.5 border border-[#FF5A00] text-[#FF5A00] hover:bg-[#FF5A00] hover:text-white transition-colors rounded-[3px] text-sm font-bold disabled:opacity-50"
                >
                  {applyingCoupon ? 'Applying...' : 'Apply coupon'}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Cart Totals Box */}
          <div className="lg:col-span-4 border border-gray-200 rounded-md bg-white p-6">
            <h2 className="text-lg font-heading font-bold text-[#FF5A00] mb-6">
              Cart Totals
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center">
                <span className="font-bold text-black">Subtotal</span>
                <span className="font-bold text-black">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-emerald-700">
                  <span className="font-semibold">Discount ({couponCode})</span>
                  <span className="font-bold">-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-1">
                <span className="font-bold text-black">Total</span>
                <span className="font-bold text-black">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full mt-7 bg-[#FF5A00] hover:bg-[#e04f00] transition-colors text-white font-bold text-xs tracking-wider uppercase py-3.5 rounded-[3px]"
            >
              PROCEED TO CHECKOUT
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}