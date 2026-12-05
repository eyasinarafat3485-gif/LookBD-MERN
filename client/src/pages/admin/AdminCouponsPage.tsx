import { Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/common/Button.tsx';
import { useUI } from '../../contexts/UIContext.tsx';
import { adminService, type CouponRecord } from '../../services/adminService.ts';
import { extractApiError } from '../../utils/formatters.ts';

export function AdminCouponsPage() {
  const { showToast } = useUI();
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setCoupons(await adminService.getCoupons());
    } catch {
      setCoupons([]);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminService.createCoupon({
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
      });
      setCode('');
      showToast('Coupon created', 'success');
      await load();
    } catch (err) {
      showToast(extractApiError(err, 'Failed to create coupon'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (coupon: CouponRecord) => {
    try {
      const updated = await adminService.toggleCoupon(coupon._id, !coupon.isActive);
      setCoupons((prev) =>
        prev.map((c) => (c._id === coupon._id ? updated : c))
      );
      showToast(
        `Coupon ${updated.code} ${updated.isActive ? 'activated' : 'deactivated'}`,
        'success'
      );
    } catch (err) {
      showToast(extractApiError(err, 'Update failed'), 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminService.deleteCoupon(id);
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      showToast('Coupon deleted', 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Delete failed'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-lg sm:text-2xl font-heading font-bold text-ink whitespace-nowrap">Coupons Management</h1>

      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
      >
        <input
          type="text"
          required
          placeholder="Code (e.g. FASHION10)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded text-sm"
        />
        <select
          value={discountType}
          onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
          className="px-3 py-2 border border-slate-300 rounded text-sm bg-white"
        >
          <option value="percent">Percent (%)</option>
          <option value="fixed">Fixed (৳)</option>
        </select>
        <input
          type="number"
          required
          min={1}
          placeholder="Value"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded text-sm"
        />
        <input
          type="number"
          min={0}
          placeholder="Min Order (৳)"
          value={minOrderAmount}
          onChange={(e) => setMinOrderAmount(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded text-sm"
        />
        <Button type="submit" isLoading={saving}>
          Add Coupon
        </Button>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {coupons.map((c) => (
          <div key={c._id} className="p-4 flex items-center justify-between text-sm">
            <div>
              <p className="font-bold">{c.code}</p>
              <p className="text-xs text-ink-muted">
                {c.discountValue}
                {c.discountType === 'percent' ? '%' : ' ৳'} off • Min{' '}
                {c.minOrderAmount} ৳ • Used {c.usedCount} times
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => void handleToggle(c)}
                className={`text-xs font-bold px-2.5 py-1 rounded ${c.isActive
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-ink-muted border border-slate-200'
                  }`}
              >
                {c.isActive ? 'Active' : 'Inactive'}
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(c._id)}
                className="text-red-600 hover:text-red-800"
                aria-label="Delete coupon"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
