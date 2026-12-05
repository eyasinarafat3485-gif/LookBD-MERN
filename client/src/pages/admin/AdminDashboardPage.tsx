import { AlertTriangle, DollarSign, Package, ShoppingCart, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService, type AdminStats } from '../../services/adminService.ts';
import { formatPrice } from '../../utils/formatters.ts';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void adminService
      .getStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-ink-muted">Loading dashboard analytics...</p>;
  }

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatPrice(stats?.totalRevenue ?? 0),
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Total Orders',
      value: String(stats?.totalOrders ?? 0),
      icon: ShoppingCart,
      color: 'text-primary bg-primary/10',
    },
    {
      label: 'Customers',
      value: String(stats?.totalCustomers ?? 0),
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Products',
      value: String(stats?.totalProducts ?? 0),
      icon: Package,
      color: 'text-amber-600 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-lg sm:text-2xl font-heading font-bold text-ink whitespace-nowrap">
        Dashboard Overview
      </h1>

      {/* KPI Cards */}
      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white border border-slate-200 rounded-lg p-3.5 sm:p-5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-semibold text-ink-muted uppercase truncate">
                  {k.label}
                </p>
                <p className="text-lg sm:text-2xl font-extrabold text-ink mt-1 truncate">
                  {k.value}
                </p>
              </div>
              <div
                className={`w-9 h-9 sm:w-11 sm:h-11 rounded-lg flex items-center justify-center shrink-0 ${k.color}`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Breakdown */}
      {stats && Object.keys(stats.statusBreakdown).length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-heading font-bold mb-3">
            Sales & Order Status Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {Object.entries(stats.statusBreakdown).map(([status, count]) => (
              <div
                key={status}
                className="bg-surface-soft border border-slate-200 rounded p-3 text-center"
              >
                <p className="text-xs uppercase font-bold text-ink-muted">{status}</p>
                <p className="text-xl font-extrabold text-ink mt-0.5">{count}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-heading font-bold">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-primary hover:underline">
              View All
            </Link>
          </div>
          {!stats || stats.recentOrders.length === 0 ? (
            <p className="text-sm text-ink-muted">No orders yet.</p>
          ) : (
            <div className="divide-y divide-slate-200 text-sm">
              {stats.recentOrders.map((ord) => (
                <div key={ord.orderNumber} className="py-2.5 flex justify-between gap-2">
                  <div>
                    <p className="font-bold">{ord.orderNumber}</p>
                    <p className="text-xs text-ink-muted">
                      {ord.customer.name} {ord.isGuestOrder ? '(Guest)' : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      {formatPrice(ord.totalAmount)}
                    </p>
                    <span className="text-[11px] uppercase font-semibold text-ink-muted">
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-heading font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Low Stock Inventory ({stats?.lowStockCount ?? 0})
            </h2>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage Stock
            </Link>
          </div>
          {!stats || stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-ink-muted">All products have healthy stock.</p>
          ) : (
            <div className="divide-y divide-slate-200 text-sm">
              {stats.lowStockProducts.map((p) => (
                <div key={p._id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{p.title}</p>
                    <p className="text-xs text-ink-muted">SKU: {p.sku}</p>
                  </div>
                  <span className="px-2.5 py-0.5 text-xs font-bold rounded bg-red-50 text-red-700 border border-red-200">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
