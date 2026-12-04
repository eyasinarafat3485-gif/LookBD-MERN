import { useEffect, useState } from 'react';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService } from '../../services/adminService.ts';
import type { OrderRecord } from '../../types/store.types.ts';
import { extractApiError, formatPrice } from '../../utils/formatters.ts';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export function AdminOrdersPage() {
  const { showToast } = useUI();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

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

  const handleStatusChange = async (id: string | undefined, nextStatus: string) => {
    if (!id) return;
    try {
      await adminService.updateOrderStatus(id, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status: nextStatus } : o))
      );
      showToast('Order status updated', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update status'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-heading font-bold">Orders Management</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded text-sm bg-white"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading orders...</p>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-soft border-b border-slate-200 text-xs uppercase text-ink-muted">
              <tr>
                <th className="px-4 py-3">Order #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {orders.map((ord) => (
                <tr key={ord.orderNumber}>
                  <td className="px-4 py-3 font-bold">{ord.orderNumber}</td>
                  <td className="px-4 py-3">
                    <div>{ord.customer.name}</div>
                    <div className="text-xs text-ink-muted">{ord.customer.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {ord.isGuestOrder ? 'Guest' : 'Registered'}
                  </td>
                  <td className="px-4 py-3 font-bold text-primary">
                    {formatPrice(ord.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={ord.status}
                      onChange={(e) => void handleStatusChange(ord._id, e.target.value)}
                      className="px-2.5 py-1 border border-slate-300 rounded text-xs font-semibold bg-white"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
