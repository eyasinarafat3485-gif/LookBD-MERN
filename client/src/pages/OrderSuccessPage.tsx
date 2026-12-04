import { CheckCircle2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import type { OrderRecord } from '../types/store.types.ts';
import { formatPrice } from '../utils/formatters.ts';

export function OrderSuccessPage() {
  const location = useLocation();
  const order = (location.state as { order?: OrderRecord } | null)?.order;

  return (
    <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-14">
      <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-lg p-8 text-center shadow-sm">
        <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
        <h1 className="text-2xl font-heading font-bold text-ink mb-2">
          Order Placed Successfully!
        </h1>
        {order ? (
          <div className="text-sm text-ink-muted space-y-2 mb-6">
            <p>
              Order Number:{' '}
              <strong className="text-ink">{order.orderNumber}</strong>
            </p>
            <p>
              Total Amount:{' '}
              <strong className="text-primary">{formatPrice(order.totalAmount)}</strong>
            </p>
            {order.isGuestOrder && (
              <p className="text-xs bg-surface-soft border border-slate-200 p-3 rounded">
                Please keep your <strong>Order ID</strong> and{' '}
                <strong>Phone Number</strong> to track your order anytime.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-ink-muted mb-6">
            Thank you for shopping with LookBD.
          </p>
        )}
        <div className="flex justify-center gap-3">
          <Link to="/track-order">
            <Button variant="outline">Track Order</Button>
          </Link>
          <Link to="/shop">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
