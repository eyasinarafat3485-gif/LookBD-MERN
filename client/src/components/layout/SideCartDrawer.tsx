import { Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext.tsx';
import { formatPrice } from '../../utils/formatters.ts';
import { Button } from '../common/Button.tsx';
import { Drawer } from '../common/Drawer.tsx';
import { QuantityStepper } from '../common/QuantityStepper.tsx';

export function SideCartDrawer() {
  const { items, subtotal, isDrawerOpen, setDrawerOpen, updateQuantity, removeItem } =
    useCart();
  const navigate = useNavigate();

  return (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={() => setDrawerOpen(false)}
      title={`Shopping Cart (${items.reduce((s, i) => s + i.quantity, 0)})`}
      position="right"
    >
      {items.length === 0 ? (
        <div className="p-6 text-center">
          <p className="text-sm text-ink-muted mb-4">Your cart is currently empty.</p>
          <Button
            onClick={() => {
              setDrawerOpen(false);
              navigate('/shop');
            }}
          >
            Continue Shopping
          </Button>
        </div>
      ) : (
        <div className="flex flex-col h-full">
          <div className="flex-1 divide-y divide-slate-200 px-5">
            {items.map((item) => (
              <div
                key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}
                className="py-4 flex gap-3"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-16 h-16 object-cover rounded border border-slate-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="text-sm font-semibold text-ink hover:text-primary line-clamp-1"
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
                  <div className="mt-2 flex items-center justify-between">
                    <QuantityStepper
                      value={item.quantity}
                      max={item.stock}
                      onChange={(q) => void updateQuantity(item.productId, q, item.variant)}
                    />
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
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 p-5 bg-surface-soft space-y-3">
            <div className="flex items-center justify-between text-base font-bold">
              <span>Subtotal</span>
              <span className="text-primary">{formatPrice(subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                variant="outline"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
              >
                View Cart
              </Button>
              <Button
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
              >
                Checkout
              </Button>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
