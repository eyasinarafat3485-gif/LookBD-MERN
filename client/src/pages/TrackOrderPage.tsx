import { Search } from 'lucide-react';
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
  const [showPhoneInput, setShowPhoneInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<
    (OrderRecord & { maskedPhone?: string }) | null
  >(null);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;

    // Step 1a: Keep initial UI clean like the image; reveal phone input on first click if empty
    if (!showPhoneInput && !phone.trim()) {
      setShowPhoneInput(true);
      return;
    }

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
    <div className="w-full mx-auto px-4 py-16 sm:py-24 bg-white">
      {/* Top Centered Header Matching Image */}
      <div className="max-w-3xl mx-auto text-center">
        <p className="text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-[#5A5A5A] mb-3">
          ORDER TRACKING
        </p>

        <h1 className="text-4xl sm:text-5xl font-heading font-extrabold text-[#111111] tracking-tight mb-4">
          Track Your Order
        </h1>

        <p className="text-base sm:text-[17px] text-[#555555] mb-2">
          Enter your order ID to see the latest update instantly.
        </p>

        <p className="text-sm font-semibold text-[#777777] mb-10">
          Today: {todayFormatted}
        </p>

        {/* Step 1: Order ID Pill Input + Black Track Now Button */}
        {step === 'request' && (
          <form onSubmit={handleRequestOtp} className="max-w-3xl mx-auto space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex-1 flex items-center bg-white border border-gray-300 rounded-2xl px-5 py-4 shadow-[0_2px_10px_rgba(0,0,0,0.02)] focus-within:border-gray-400 transition-colors">
                <Search className="w-5 h-5 text-gray-400 mr-3.5 shrink-0" />
                <input
                  type="text"
                  required
                  placeholder="Enter your order ID"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full text-sm sm:text-base text-gray-900 placeholder-gray-400 bg-transparent focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-[#0D0D0D] hover:bg-black/85 transition-colors text-white font-semibold text-sm sm:text-base px-10 py-4 rounded-2xl shrink-0 disabled:opacity-60"
              >
                {loading ? 'Tracking...' : 'Track Now'}
              </button>
            </div>

            {/* Reveals Phone Number field cleanly after clicking Track Now so OTP API works unchanged */}
            {showPhoneInput && (
              <div className="max-w-md mx-auto pt-2 text-left animate-fadeIn">
                <label className="block text-xs font-bold text-gray-700 mb-1.5 ml-1">
                  Enter Registered Phone Number for OTP Verification *
                </label>
                <input
                  type="tel"
                  required
                  autoFocus
                  placeholder="017XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-black"
                />
              </div>
            )}
          </form>
        )}
      </div>

      {/* Step 2: OTP Verification Card */}
      {step === 'verify' && (
        <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm mt-4">
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                Enter 6-Digit OTP *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 rounded-xl text-base tracking-widest text-center font-bold focus:outline-none focus:border-black"
              />
            </div>
            <div className="flex gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep('request')}
                className="flex-1 rounded-xl"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-[#0D0D0D] hover:bg-black/85 text-white rounded-xl"
                isLoading={loading}
              >
                Verify OTP
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Step 3: Tracked Order Details Result */}
      {step === 'result' && trackedOrder && (
        <div className="max-w-lg mx-auto bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm mt-4 space-y-4 text-sm">
          <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl space-y-1.5">
            <div className="flex justify-between">
              <span className="text-gray-500">Order ID</span>
              <span className="font-bold text-gray-900">{trackedOrder.orderNumber}</span>
            </div>
            {trackedOrder.maskedPhone && (
              <div className="flex justify-between">
                <span className="text-gray-500">Phone</span>
                <span className="font-semibold text-gray-900">{trackedOrder.maskedPhone}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className="font-bold uppercase text-primary">
                {trackedOrder.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment</span>
              <span className="font-semibold uppercase text-gray-900">
                {trackedOrder.paymentMethod} ({trackedOrder.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total</span>
              <span className="font-bold text-gray-900">
                {formatPrice(trackedOrder.totalAmount)}
              </span>
            </div>
          </div>

          {trackedOrder.items && trackedOrder.items.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase text-gray-500 mb-2">
                Items
              </h2>
              <div className="border border-gray-200 rounded-xl divide-y divide-gray-200">
                {trackedOrder.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex justify-between text-xs">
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
              <h2 className="text-xs font-bold uppercase text-gray-500 mb-2">
                Status Timeline
              </h2>
              <ul className="space-y-2 border-l-2 border-black pl-3">
                {trackedOrder.statusHistory.map((h, idx) => (
                  <li key={idx} className="text-xs">
                    <span className="font-bold uppercase">{h.status}</span> —{' '}
                    <span className="text-gray-500">
                      {new Date(h.changedAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full rounded-xl"
            onClick={() => {
              setStep('request');
              setShowPhoneInput(false);
              setOtp('');
              setTrackedOrder(null);
            }}
          >
            Track Another Order
          </Button>
        </div>
      )}
    </div>
  );
}