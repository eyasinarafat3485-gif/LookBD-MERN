import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUI } from '../contexts/UIContext.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { authClient } from '../lib/authClient.ts';
import { apiClient } from '../services/apiClient.ts';
import { orderService } from '../services/storeService.ts';
import type { OrderRecord } from '../types/store.types.ts';
import { extractApiError, formatPrice } from '../utils/formatters.ts';

type AccountTab = 'dashboard' | 'orders' | 'addresses' | 'details';

export function AccountPage() {
  const { user, logout, refreshSession } = useAuth();
  const { showToast } = useUI();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AccountTab>('details');

  // Account Details fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);

  // Addresses fields
  const [phone, setPhone] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [savingAddress, setSavingAddress] = useState(false);

  // Orders state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const parts = (user.name || '').trim().split(/\s+/);
    setFirstName(parts.slice(0, -1).join(' ') || parts[0] || '');
    setLastName(parts.length > 1 ? parts[parts.length - 1] : '');
    setDisplayName(user.name || '');
    setEmail(user.email || '');
    setPhone(user.phone || '');
    setDefaultAddress(user.defaultAddress || '');
  }, [user]);

  useEffect(() => {
    if (tab !== 'orders') return;
    let cancelled = false;
    setLoadingOrders(true);
    void orderService
      .getMyOrders()
      .then((list) => {
        if (!cancelled) setOrders(list);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingOrders(false);
      });
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const handleSaveDetails = async (e: FormEvent) => {
    e.preventDefault();
    const resolvedName = displayName.trim() || `${firstName} ${lastName}`.trim();
    if (!resolvedName) {
      showToast('Display name is required', 'error');
      return;
    }

    if (newPassword || confirmPassword || currentPassword) {
      if (!currentPassword || !newPassword) {
        showToast('Please enter both current and new password', 'error');
        return;
      }
      if (newPassword.length < 8) {
        showToast('New password must be at least 8 characters', 'error');
        return;
      }
      if (newPassword !== confirmPassword) {
        showToast('New password and confirmation do not match', 'error');
        return;
      }
    }

    setSavingDetails(true);
    try {
      await apiClient.patch('/auth/profile', { name: resolvedName });

      if (currentPassword && newPassword) {
        const pwRes = await authClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: false,
        });
        if (pwRes.error) {
          throw new Error(pwRes.error.message || 'Password change failed');
        }
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }

      await refreshSession();
      showToast('Account details saved', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to save changes'), 'error');
    } finally {
      setSavingDetails(false);
    }
  };

  const handleSaveAddress = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      await apiClient.patch('/auth/profile', {
        phone: phone.trim() || null,
        defaultAddress: defaultAddress.trim() || null,
      });
      await refreshSession();
      showToast('Address updated', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update address'), 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const sidebarItems: Array<{ key: AccountTab; label: string }> = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'orders', label: 'Orders' },
    { key: 'addresses', label: 'Addresses' },
    { key: 'details', label: 'Account Details' },
  ];

  return (
    <div>
      {/* Page Header Banner */}
      <div className="bg-[#FDF2EC] py-7 px-4 text-center border-b border-orange-100">
        <h1 className="text-2xl sm:text-3xl font-heading font-extrabold uppercase tracking-wide text-ink">
          My Account
        </h1>
      </div>

      {/* Two-Column Dashboard */}
      <div className="w-full mx-auto px-1 py-10 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
        {/* Left Navigation Buttons */}
        <aside className="space-y-1.5">
          {sidebarItems.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full py-3 px-4 text-sm font-semibold text-center rounded-[2px] transition-colors ${
                  active
                    ? 'bg-black text-white'
                    : 'bg-primary hover:bg-primary-hover text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full py-3 px-4 text-sm font-semibold text-center rounded-[2px] bg-primary hover:bg-primary-hover text-white transition-colors"
          >
            Logout
          </button>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="block w-full py-3 px-4 text-sm font-bold text-center rounded-[2px] bg-black hover:bg-neutral-800 text-white transition-colors"
            >
              Admin Dashboard
            </Link>
          )}
        </aside>

        {/* Right Content Box */}
        <section className="border border-slate-300 bg-white p-6 sm:p-8">
          {tab === 'dashboard' && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Account Dashboard
              </p>
              <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-ink">
                Hello, {user?.name}
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                From your account dashboard you can view your{' '}
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-primary font-semibold underline"
                >
                  recent orders
                </button>
                , manage your{' '}
                <button
                  type="button"
                  onClick={() => setTab('addresses')}
                  className="text-primary font-semibold underline"
                >
                  shipping address
                </button>
                , and edit your{' '}
                <button
                  type="button"
                  onClick={() => setTab('details')}
                  className="text-primary font-semibold underline"
                >
                  password and account details
                </button>
                .
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/wishlist"
                  className="px-4 py-2.5 bg-black text-white text-xs font-bold uppercase rounded-[2px]"
                >
                  My Wishlist
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="px-4 py-2.5 bg-primary text-white text-xs font-bold uppercase rounded-[2px]"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div>
              <h2 className="text-lg font-heading font-bold text-ink mb-4">
                Order History
              </h2>
              {loadingOrders ? (
                <p className="text-sm text-ink-muted">Loading orders...</p>
              ) : orders.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No orders have been placed yet.{' '}
                  <Link to="/shop" className="text-primary font-semibold underline">
                    Browse products
                  </Link>
                </p>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => {
                    const isExpanded = expandedOrder === ord.orderNumber;
                    return (
                      <div
                        key={ord.orderNumber}
                        className="border border-slate-200 rounded-[2px] p-4 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-sm">{ord.orderNumber}</p>
                            <p className="text-xs text-ink-muted">
                              {new Date(ord.createdAt).toLocaleDateString()} •{' '}
                              {ord.items.length} item(s) • {ord.paymentMethod.toUpperCase()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold uppercase px-2.5 py-1 bg-surface-soft border border-slate-200 rounded-[2px]">
                              {ord.status}
                            </span>
                            <span className="font-bold text-primary">
                              {formatPrice(ord.totalAmount)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedOrder(isExpanded ? null : ord.orderNumber)
                              }
                              className="text-xs font-semibold text-primary hover:underline"
                            >
                              {isExpanded ? 'Hide' : 'View'}
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-slate-200 pt-3 text-xs space-y-2">
                            {ord.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between">
                                <span>
                                  {item.title} × {item.quantity}
                                </span>
                                <span className="font-semibold">
                                  {formatPrice(item.lineTotal)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <form onSubmit={handleSaveAddress} className="space-y-4">
              <h2 className="text-lg font-heading font-bold text-ink">
                Shipping Address
              </h2>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Phone Number (BD)
                </label>
                <input
                  type="tel"
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Default Delivery Address
                </label>
                <textarea
                  rows={3}
                  value={defaultAddress}
                  onChange={(e) => setDefaultAddress(e.target.value)}
                  className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <button
                type="submit"
                disabled={savingAddress}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase px-6 py-3 rounded-[2px] disabled:opacity-60"
              >
                {savingAddress ? 'Saving...' : 'Save Address'}
              </button>
            </form>
          )}

          {tab === 'details' && (
            <form onSubmit={handleSaveDetails} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    First name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Last name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Display name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                />
                <p className="text-[11px] italic text-primary mt-1">
                  This will be how your name will be displayed in the account section and in reviews
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink mb-1">
                  Email address <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full px-3 py-2.5 border border-black bg-slate-50 text-sm text-ink-muted"
                />
              </div>

              <div className="pt-3 space-y-4">
                <h2 className="text-sm font-heading font-bold text-ink">
                  Password change
                </h2>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Current password (leave blank to leave unchanged)
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3 py-2.5 border border-black bg-blue-50/40 text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    New password (leave blank to leave unchanged)
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink mb-1">
                    Confirm new password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2.5 border border-black text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingDetails}
                  className="bg-primary hover:bg-primary-hover text-white text-xs font-bold uppercase px-6 py-3 rounded-[2px] disabled:opacity-60"
                >
                  {savingDetails ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
