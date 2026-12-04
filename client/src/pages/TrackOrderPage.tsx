import { useState, type FormEvent } from 'react';
import { Button } from '../components/common/Button.tsx';
import { useUI } from '../contexts/UIContext.tsx';
import { orderService } from '../services/storeService.ts';
import type { OrderRecord } from '../types/store.types.ts';
import { extractApiError, formatPrice } from '../utils/formatters.ts';

export function TrackOrderPage() {
  const { showToast } = useUI();
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'request' | 'verify' | 'result'>('request');
  const [loading, setLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<
    (OrderRecord & { maskedPhone?: string }) | null
  >(null);

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await orderService.requestTrackingOtp(
        orderNumber.trim(),
        phone.trim()
      );
      showToast(res.message || 'Verification OTP sent', 'info');
      setStep('verify');
    } catch (err) {
      showToast(extractApiError(err, 'Could not request OTP'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await orderService.verifyTrackingOtp(
        orderNumber.trim(),
        phone.trim(),
        otp.trim()
      );
      setTrackedOrder(data);
      setStep('result');
    } catch (err) {
      showToast(extractApiError(err, 'Invalid or expired OTP'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-12">
      <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-heading font-bold text-ink mb-2">
          Track Your Order
        </h1>
        <p className="text-sm text-ink-muted mb-6">
          Enter your Order ID and Phone Number to verify via OTP and see the
          latest update instantly.
        </p>

        {step === 'request' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1">Order ID *</label>
              <input
                type="text"
                required
                placeholder="e.g. LBD-20261204-1234"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-[2px] text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <Button type="submit" className="w-full" isLoading={loading}>
              Track Now
            </Button>
          </form>
        )}

        {step === 'verify' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1">
                Enter 6-Digit OTP *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-[2px] text-sm tracking-widest text-center font-bold focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('request')}
                className="flex-1"
              >
                Back
              </Button>
              <Button type="submit" className="flex-1" isLoading={loading}>
                Verify OTP
              </Button>
            </div>
          </form>
        )}

        {step === 'result' && trackedOrder && (
          <div className="space-y-4 text-sm">
            <div className="bg-surface-soft border border-slate-200 p-4 rounded space-y-1.5">
              <div className="flex justify-between">
                <span className="text-ink-muted">Order ID</span>
                <span className="font-bold">{trackedOrder.orderNumber}</span>
              </div>
              {trackedOrder.maskedPhone && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Phone</span>
                  <span className="font-semibold">{trackedOrder.maskedPhone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-muted">Status</span>
                <span className="font-bold uppercase text-primary">
                  {trackedOrder.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Payment</span>
                <span className="font-semibold uppercase">
                  {trackedOrder.paymentMethod} ({trackedOrder.paymentStatus})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Total</span>
                <span className="font-bold">
                  {formatPrice(trackedOrder.totalAmount)}
                </span>
              </div>
            </div>

            {trackedOrder.items && trackedOrder.items.length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase text-ink-muted mb-2">
                  Items
                </h2>
                <div className="border border-slate-200 rounded divide-y divide-slate-200">
                  {trackedOrder.items.map((item, idx) => (
                    <div key={idx} className="p-2.5 flex justify-between text-xs">
                      <span>
                        {item.title} × <strong>{item.quantity}</strong>
                      </span>
                      <span className="font-semibold">
                        {formatPrice(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {trackedOrder.statusHistory && trackedOrder.statusHistory.length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase text-ink-muted mb-2">
                  Status Timeline
                </h2>
                <ul className="space-y-2 border-l-2 border-primary pl-3">
                  {trackedOrder.statusHistory.map((h, idx) => (
                    <li key={idx} className="text-xs">
                      <span className="font-bold uppercase">{h.status}</span> —{' '}
                      <span className="text-ink-muted">
                        {new Date(h.changedAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setStep('request');
                setOtp('');
                setTrackedOrder(null);
              }}
            >
              Track Another Order
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
