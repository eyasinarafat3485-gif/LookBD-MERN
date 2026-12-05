import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService } from '../../services/adminService.ts';
import type { OrderRecord } from '../../types/store.types.ts';
import { extractApiError, formatPrice } from '../../utils/formatters.ts';

const STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  shipped: 'bg-sky-50 text-sky-700 border-sky-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function AdminOrdersPage() {
  const { showToast } = useUI();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminService.getOrders(1, statusFilter);
      setOrders(res.orders);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter]);

  const handleStatusChange = async (
    id: string | undefined,
    nextStatus: string
  ) => {
    if (!id) return;

    try {
      await adminService.updateOrderStatus(id, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === id ? { ...o, status: nextStatus } : o
        )
      );
      if (selectedOrder?._id === id) {
        setSelectedOrder((prev) =>
          prev ? { ...prev, status: nextStatus } : null
        );
      }
      showToast('Order status updated', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update status'), 'error');
    }
  };

  const formatOrderDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatVariant = (variant?: Record<string, string> | null) => {
    if (!variant) return null;
    const entries = Object.entries(variant);
    if (entries.length === 0) return null;
    return entries.map(([key, val]) => `${key}: ${val}`).join(', ');
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-lg sm:text-2xl font-heading font-bold text-ink whitespace-nowrap">
          Orders Management
        </h1>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Orders List / Table */}
      {loading ? (
        <p className="text-sm text-ink-muted">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-ink-muted">
          No orders found.
        </div>
      ) : (
        <>
          {/* 1. Mobile & Tablet Card View (১০২৪px-এর নিচে দেখাবে) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
            {orders.map((ord) => {
              const firstItem = ord.items?.[0];
              const extraItemsCount = (ord.items?.length ?? 0) - 1;
              const totalQty =
                ord.items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

              return (
                <div
                  key={ord._id || ord.orderNumber}
                  className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-xs"
                >
                  {/* Top Row: Order # & Type */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="font-bold text-slate-900 hover:text-primary text-sm text-left"
                      >
                        {ord.orderNumber}
                      </button>
                      {ord.createdAt && (
                        <div className="text-xs text-ink-muted mt-0.5">
                          {formatOrderDate(ord.createdAt)}
                        </div>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium shrink-0 ${ord.isGuestOrder
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-emerald-50 text-emerald-700'
                        }`}
                    >
                      {ord.isGuestOrder ? 'Guest' : 'Registered'}
                    </span>
                  </div>

                  {/* Customer Info */}
                  <div className="text-xs space-y-0.5">
                    <div className="font-semibold text-sm text-slate-800">
                      {ord.customer.name}{' '}
                      <span className="font-normal text-ink-muted">
                        ({ord.customer.phone})
                      </span>
                    </div>
                    {ord.customer.address && (
                      <div className="text-slate-500">{ord.customer.address}</div>
                    )}
                  </div>

                  {/* Product Summary */}
                  <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-md border border-slate-100">
                    {firstItem?.image ? (
                      <img
                        src={firstItem.image}
                        alt={firstItem.title}
                        className="w-10 h-10 rounded object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400 shrink-0">
                        N/A
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-xs text-slate-900 truncate">
                        {firstItem?.title || 'Product Item'}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="text-[11px] text-ink-muted">
                          Total Qty: {totalQty}
                        </span>
                        {extraItemsCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(ord)}
                            className="text-[11px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded"
                          >
                            + {extraItemsCount} more{' '}
                            {extraItemsCount === 1 ? 'item' : 'items'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Total, Status & Details */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div>
                      <div className="font-bold text-primary text-sm">
                        {formatPrice(ord.totalAmount)}
                      </div>
                      <div className="text-[10px] uppercase font-medium text-ink-muted">
                        {ord.paymentMethod} •{' '}
                        <span
                          className={
                            ord.paymentStatus === 'paid'
                              ? 'text-emerald-600 font-semibold'
                              : 'text-amber-600 font-semibold'
                          }
                        >
                          {ord.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          void handleStatusChange(ord._id, e.target.value)
                        }
                        className={`px-2 py-1.5 border rounded-md text-[11px] font-bold uppercase cursor-pointer focus:outline-none ${STATUS_COLORS[ord.status] ||
                          'bg-white border-slate-300 text-slate-700'
                          }`}
                      >
                        {STATUSES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-white text-slate-900"
                          >
                            {s.toUpperCase()}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. Laptop & Desktop Fixed-Fit Table View (কোনো Horizontal Scroll ছাড়া) */}
          <div className="hidden lg:block bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
            <table className="w-full text-sm text-left table-auto">
              <thead className="bg-surface-soft border-b border-slate-200 text-[11px] uppercase text-ink-muted">
                <tr>
                  <th className="px-3 py-3">Order #</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-2 py-3 text-center">Qty</th>
                  <th className="px-3 py-3">Total & Payment</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {orders.map((ord) => {
                  const firstItem = ord.items?.[0];
                  const extraItemsCount = (ord.items?.length ?? 0) - 1;
                  const totalQty =
                    ord.items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

                  return (
                    <tr
                      key={ord._id || ord.orderNumber}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      {/* Order Number & Date */}
                      <td className="px-3 py-3 align-middle whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="font-bold text-xs xl:text-sm text-slate-900 hover:text-primary transition-colors text-left"
                        >
                          {ord.orderNumber}
                        </button>
                        {ord.createdAt && (
                          <div className="text-[11px] text-ink-muted mt-0.5">
                            {formatOrderDate(ord.createdAt)}
                          </div>
                        )}
                      </td>

                      {/* Customer Info + Guest/Registered Badge */}
                      <td className="px-3 py-3 align-middle">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-medium text-slate-900">
                            {ord.customer.name}
                          </span>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold ${ord.isGuestOrder
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-emerald-50 text-emerald-700'
                              }`}
                          >
                            {ord.isGuestOrder ? 'Guest' : 'Reg'}
                          </span>
                        </div>
                        <div className="text-xs text-ink-muted mt-0.5">
                          {ord.customer.phone}
                        </div>
                        {ord.customer.address && (
                          <div className="text-[11px] text-slate-500 truncate max-w-[130px] xl:max-w-[170px]">
                            {ord.customer.address}
                          </div>
                        )}
                      </td>

                      {/* Product Summary (+ More Items) */}
                      <td className="px-3 py-3 align-middle">
                        <div className="flex items-center gap-2.5">
                          {firstItem?.image ? (
                            <img
                              src={firstItem.image}
                              alt={firstItem.title}
                              className="w-9 h-9 rounded object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded bg-slate-100 border border-slate-200 flex items-center justify-center text-xs text-slate-400 shrink-0">
                              N/A
                            </div>
                          )}

                          <div className="min-w-0">
                            <div
                              title={firstItem?.title}
                              className="font-medium text-xs xl:text-sm text-slate-900 truncate max-w-[145px] xl:max-w-[210px]"
                            >
                              {firstItem?.title || 'Product Item'}
                            </div>

                            <div className="flex items-center gap-1.5 mt-0.5">
                              {firstItem?.sku && (
                                <span className="text-[11px] text-ink-muted font-mono">
                                  {firstItem.sku}
                                </span>
                              )}

                              {extraItemsCount > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrder(ord)}
                                  className="text-[11px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded hover:bg-primary/20 transition-colors whitespace-nowrap"
                                >
                                  + {extraItemsCount} more
                                </button>
                              ) : (
                                firstItem?.slug && (
                                  <Link
                                    to={`/product/${firstItem.slug}`}
                                    className="text-[11px] text-primary hover:underline whitespace-nowrap"
                                  >
                                    View
                                  </Link>
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Total Quantity */}
                      <td className="px-2 py-3 align-middle text-center font-semibold text-slate-800">
                        {totalQty}
                      </td>

                      {/* Total Price & Payment */}
                      <td className="px-3 py-3 align-middle whitespace-nowrap">
                        <div className="font-bold text-primary text-xs xl:text-sm">
                          {formatPrice(ord.totalAmount)}
                        </div>
                        <div className="text-[10px] uppercase font-medium text-ink-muted mt-0.5">
                          {ord.paymentMethod} •{' '}
                          <span
                            className={
                              ord.paymentStatus === 'paid'
                                ? 'text-emerald-600 font-semibold'
                                : 'text-amber-600 font-semibold'
                            }
                          >
                            {ord.paymentStatus}
                          </span>
                        </div>
                      </td>

                      {/* Status Dropdown */}
                      <td className="px-3 py-3 align-middle whitespace-nowrap">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            void handleStatusChange(ord._id, e.target.value)
                          }
                          className={`px-2 py-1 border rounded-md text-[11px] font-bold uppercase cursor-pointer focus:outline-none ${STATUS_COLORS[ord.status] ||
                            'bg-white border-slate-300 text-slate-700'
                            }`}
                        >
                          {STATUSES.map((s) => (
                            <option
                              key={s}
                              value={s}
                              className="bg-white text-slate-900"
                            >
                              {s.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Action Button */}
                      <td className="px-3 py-3 align-middle text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-ink-muted">
                  {selectedOrder.isGuestOrder
                    ? 'Guest Checkout'
                    : 'Registered Customer'}{' '}
                  {selectedOrder.createdAt &&
                    `• ${formatOrderDate(selectedOrder.createdAt)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold px-2"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-5 text-sm">
              {/* Customer & Address Info */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 space-y-1">
                <div className="font-semibold text-slate-900">
                  {selectedOrder.customer.name}
                </div>
                <div className="text-xs text-slate-600">
                  Phone: {selectedOrder.customer.phone}
                </div>
                {selectedOrder.customer.email && (
                  <div className="text-xs text-slate-600">
                    Email: {selectedOrder.customer.email}
                  </div>
                )}
                {selectedOrder.customer.address && (
                  <div className="text-xs text-slate-700 font-medium pt-1">
                    Delivery Address: {selectedOrder.customer.address}
                  </div>
                )}
              </div>

              {/* Ordered Items List */}
              <div>
                <h3 className="text-xs font-bold uppercase text-ink-muted mb-2.5">
                  Ordered Items ({selectedOrder.items?.length ?? 0})
                </h3>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {selectedOrder.items?.map((item, idx) => {
                    const variantLabel = formatVariant(item.variant);

                    return (
                      <div
                        key={item.productId || idx}
                        className="flex items-center justify-between gap-3 p-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-12 h-12 rounded object-cover border border-slate-200 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-slate-900 truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-ink-muted mt-0.5">
                              {item.sku && (
                                <span className="font-mono mr-2">
                                  SKU: {item.sku}
                                </span>
                              )}
                              {variantLabel && (
                                <span className="mr-2">• {variantLabel}</span>
                              )}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                            </div>
                            {item.slug && (
                              <Link
                                to={`/product/${item.slug}`}
                                className="inline-block text-xs text-primary hover:underline mt-0.5"
                              >
                                View Product Page
                              </Link>
                            )}
                          </div>
                        </div>

                        <div className="font-semibold text-slate-900 shrink-0">
                          {formatPrice(item.lineTotal)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Price Breakdown Footer */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200/80 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charge</span>
                  <span>{formatPrice(selectedOrder.deliveryCharge)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>
                      Discount{' '}
                      {selectedOrder.couponCode &&
                        `(${selectedOrder.couponCode})`}
                    </span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm">
                  <span className="font-bold text-slate-800">
                    Total ({selectedOrder.paymentMethod.toUpperCase()} -{' '}
                    {selectedOrder.paymentStatus.toUpperCase()})
                  </span>
                  <span className="text-base font-bold text-primary">
                    {formatPrice(selectedOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}