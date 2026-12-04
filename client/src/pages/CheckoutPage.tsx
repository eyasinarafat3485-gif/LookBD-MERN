import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
import { useCart } from '../contexts/CartContext.tsx';
import { useUI } from '../contexts/UIContext.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { orderService } from '../services/storeService.ts';
import type { DeliveryZone, PaymentMethod } from '../types/store.types.ts';
import { extractApiError, formatPrice } from '../utils/formatters.ts';

const DELIVERY_RATES: Record<DeliveryZone, number> = {
  inside_dhaka: 60,
  outside_dhaka: 120,
};

export function CheckoutPage() {
  const { items, subtotal, couponCode, discountAmount, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useUI();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('inside_dhaka');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || user.phone || '');
      setAddress((prev) => prev || user.defaultAddress || '');
    }
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-12">
        <EmptyState
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          action={
            <Link to="/shop">
              <Button>Go to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const deliveryCharge = DELIVERY_RATES[deliveryZone];
  const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await orderService.createOrder({
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          address: address.trim(),
        },
        deliveryZone,
        paymentMethod,
        couponCode,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          variant: i.variant ?? null,
        })),
      });
      clearCart();
      navigate('/order-success', { state: { order } });
    } catch (err) {
      showToast(extractApiError(err, 'Failed to place order'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink mb-2">
        Checkout
      </h1>
      {!isAuthenticated && (
        <p className="text-sm text-ink-muted mb-6">
          Checking out as a <strong>Guest</strong>.{' '}
          <Link to="/login" className="text-primary font-semibold underline">
            Log in
          </Link>{' '}
          if you want to save this order to your account.
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[2px] p-6 space-y-5">
          <h2 className="text-lg font-heading font-bold">Shipping Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Phone Number (BD) *
              </label>
              <input
                type="tel"
                required
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">
              Email Address {!isAuthenticated && '(Optional)'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Full Address *</label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, Road, Area, District"
              className="w-full px-3 py-2 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold mb-2">Delivery Zone</label>
              <div className="space-y-2">
                <label className="flex items-center justify-between p-3 border border-slate-300 rounded-[2px] text-sm cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="deliveryZone"
                      checked={deliveryZone === 'inside_dhaka'}
                      onChange={() => setDeliveryZone('inside_dhaka')}
                      className="accent-primary"
                    />
                    Inside Dhaka
                  </span>
                  <span className="font-bold">{formatPrice(60)}</span>
                </label>
                <label className="flex items-center justify-between p-3 border border-slate-300 rounded-[2px] text-sm cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="deliveryZone"
                      checked={deliveryZone === 'outside_dhaka'}
                      onChange={() => setDeliveryZone('outside_dhaka')}
                      className="accent-primary"
                    />
                    Outside Dhaka
                  </span>
                  <span className="font-bold">{formatPrice(120)}</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-2">Payment Method</label>
              <div className="space-y-2">
                {[
                  { id: 'cod', label: 'Cash on Delivery (COD)' },
                  { id: 'bkash', label: 'bKash' },
                  { id: 'nagad', label: 'Nagad' },
                  { id: 'sslcommerz', label: 'SSLCommerz (Cards/Mobile)' },
                ].map((pm) => (
                  <label
                    key={pm.id}
                    className="flex items-center gap-2 p-2.5 border border-slate-300 rounded-[2px] text-sm cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id as PaymentMethod)}
                      className="accent-primary"
                    />
                    <span>{pm.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-surface-soft border border-slate-200 rounded-[2px] p-6 h-fit space-y-4">
          <h2 className="text-lg font-heading font-bold">Your Order</h2>
          <div className="divide-y divide-slate-200 max-h-64 overflow-y-auto">
            {items.map((item) => (
              <div
                key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}
                className="py-2.5 flex justify-between text-sm gap-2"
              >
                <span className="text-ink">
                  {item.title} × <strong>{item.quantity}</strong>
                </span>
                <span className="font-semibold shrink-0">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Delivery Charge</span>
              <span>{formatPrice(deliveryCharge)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({couponCode})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-extrabold border-t border-slate-200 pt-2">
              <span>Total</span>
              <span className="text-primary">{formatPrice(totalAmount)}</span>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={submitting}>
            Place Order
          </Button>
        </div>
      </form>
    </div>
  );
}
