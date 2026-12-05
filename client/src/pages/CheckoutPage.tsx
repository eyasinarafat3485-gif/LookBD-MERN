// import { Mail, MapPin, Minus, Phone, Plus, Trash2, Truck, User } from 'lucide-react';
// import { useEffect, useState, type FormEvent } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { Button } from '../components/common/Button.tsx';
// import { EmptyState } from '../components/common/EmptyState.tsx';
// import { useCart } from '../contexts/CartContext.tsx';
// import { useUI } from '../contexts/UIContext.tsx';
// import { useAuth } from '../hooks/useAuth.ts';
// import { cartService, orderService } from '../services/storeService.ts';
// import type { DeliveryZone, PaymentMethod } from '../types/store.types.ts';
// import { extractApiError, formatPrice } from '../utils/formatters.ts';

// const DELIVERY_RATES: Record<DeliveryZone, number> = {
//   inside_dhaka: 60,
//   outside_dhaka: 120,
// };

// // Custom Loading Spinner matching your image (dark circle with orbiting white dot)
// function CheckoutLoader() {
//   return (
//     <div
//       className="w-8 h-8 rounded-full bg-[#595959] relative animate-spin shadow-sm"
//       aria-label="Updating..."
//     >
//       <span className="w-2.5 h-2.5 rounded-full bg-white absolute bottom-1.5 left-1/2 -translate-x-1/2" />
//     </div>
//   );
// }

// export function CheckoutPage() {
//   const {
//     items,
//     subtotal,
//     couponCode,
//     discountAmount,
//     updateQuantity,
//     removeItem,
//     setCoupon,
//     clearCart,
//   } = useCart();
//   const { isAuthenticated, user } = useAuth();
//   const { showToast } = useUI();
//   const navigate = useNavigate();

//   const [name, setName] = useState('');
//   const [phone, setPhone] = useState('');
//   const [email, setEmail] = useState('');
//   const [address, setAddress] = useState('');
//   const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('inside_dhaka');
//   const [paymentMethod] = useState<PaymentMethod>('cod');
//   const [submitting, setSubmitting] = useState(false);

//   const [codeInput, setCodeInput] = useState(couponCode || '');
//   const [applyingCoupon, setApplyingCoupon] = useState(false);
//   const [isUpdatingOrder, setIsUpdatingOrder] = useState(false);

//   useEffect(() => {
//     if (user) {
//       setName((prev) => prev || user.name || '');
//       setEmail((prev) => prev || user.email || '');
//       setPhone((prev) => prev || user.phone || '');
//       setAddress((prev) => prev || user.defaultAddress || '');
//     }
//   }, [user]);

//   if (items.length === 0) {
//     return (
//       <div className="max-w-7xl mx-auto sm:px-1 py-12">
//         <EmptyState
//           title="Your cart is empty"
//           description="Add products to your cart before proceeding to checkout."
//           action={
//             <Link to="/shop">
//               <Button>Go to Shop</Button>
//             </Link>
//           }
//         />
//       </div>
//     );
//   }

//   const deliveryCharge = DELIVERY_RATES[deliveryZone];
//   const totalAmount = Math.max(0, subtotal + deliveryCharge - discountAmount);

//   // Trigger brief visual loader when delivery zone changes
//   const handleDeliveryZoneChange = (zone: DeliveryZone) => {
//     setIsUpdatingOrder(true);
//     setDeliveryZone(zone);
//     setTimeout(() => {
//       setIsUpdatingOrder(false);
//     }, 450);
//   };

//   // Trigger loader when quantity updates
//   const handleUpdateQty = async (
//     productId: string,
//     newQty: number,
//     variant?: Record<string, string> | null
//   ) => {
//     setIsUpdatingOrder(true);
//     try {
//       await Promise.all([
//         updateQuantity(productId, newQty, variant),
//         new Promise((resolve) => setTimeout(resolve, 400)),
//       ]);
//     } finally {
//       setIsUpdatingOrder(false);
//     }
//   };

//   // Trigger loader when item is deleted
//   const handleRemoveItem = async (
//     productId: string,
//     variant?: Record<string, string> | null
//   ) => {
//     setIsUpdatingOrder(true);
//     try {
//       await Promise.all([
//         removeItem(productId, variant),
//         new Promise((resolve) => setTimeout(resolve, 400)),
//       ]);
//     } finally {
//       setIsUpdatingOrder(false);
//     }
//   };

//   const handleApplyCoupon = async () => {
//     if (!codeInput.trim()) return;
//     setApplyingCoupon(true);
//     setIsUpdatingOrder(true);
//     try {
//       const res = await cartService.applyCoupon(codeInput.trim(), subtotal);
//       setCoupon(res.code, res.discountAmount);
//       showToast(`Coupon ${res.code} applied!`, 'success');
//     } catch (err) {
//       showToast(extractApiError(err, 'Invalid or inactive coupon'), 'error');
//     } finally {
//       setApplyingCoupon(false);
//       setIsUpdatingOrder(false);
//     }
//   };

//   const handleSubmit = async (e: FormEvent) => {
//     e.preventDefault();
//     setSubmitting(true);
//     try {
//       const order = await orderService.createOrder({
//         customer: {
//           name: name.trim(),
//           phone: phone.trim(),
//           email: email.trim() || undefined,
//           address: address.trim(),
//         },
//         deliveryZone,
//         paymentMethod,
//         couponCode,
//         items: items.map((i) => ({
//           productId: i.productId,
//           quantity: i.quantity,
//           variant: i.variant ?? null,
//         })),
//       });
//       clearCart();
//       navigate('/order-success', { state: { order } });
//     } catch (err) {
//       showToast(extractApiError(err, 'Failed to place order'), 'error');
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
//       {!isAuthenticated && (
//         <p className="text-sm text-gray-600 mb-4">
//           Checking out as a <strong>Guest</strong>.{' '}
//           <Link to="/login" className="text-[#FF5A00] font-semibold underline">
//             Log in
//           </Link>{' '}
//           if you want to save this order to your account.
//         </p>
//       )}

//       <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
//         {/* Left Column: Customer Form + Payment + Place Order */}
//         <div className="lg:col-span-6 border border-gray-200 bg-white rounded-[2px] overflow-hidden">
//           {/* Orange Top Banner */}
//           <div className="bg-[#FF5A00] text-white px-6 py-4 font-bold text-sm">
//             Complete your order by filling in the details and clicking the order button.
//           </div>

//           <div className="p-6 space-y-5">
//             {/* Full Name */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-1.5">
//                 Full Name <span className="text-red-600">*</span>
//               </label>
//               <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
//                 <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
//                   <User className="w-4 h-4 fill-current" />
//                 </span>
//                 <input
//                   type="text"
//                   required
//                   placeholder="Enter your full name"
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
//                 />
//               </div>
//             </div>

//             {/* Email Address */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-1.5">
//                 Email Address {!isAuthenticated ? '(Optional)' : <span className="text-red-600">*</span>}
//               </label>
//               <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
//                 <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
//                   <Mail className="w-4 h-4" />
//                 </span>
//                 <input
//                   type="email"
//                   placeholder="Enter your email address"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
//                 />
//               </div>
//             </div>

//             {/* Phone Number */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-1.5">
//                 Phone Number <span className="text-red-600">*</span>
//               </label>
//               <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
//                 <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
//                   <Phone className="w-4 h-4 fill-current" />
//                 </span>
//                 <input
//                   type="tel"
//                   required
//                   placeholder="Enter your mobile number"
//                   value={phone}
//                   onChange={(e) => setPhone(e.target.value)}
//                   className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
//                 />
//               </div>
//             </div>

//             {/* Full Address */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-1.5">
//                 Full Address <span className="text-red-600">*</span>
//               </label>
//               <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
//                 <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
//                   <MapPin className="w-4 h-4 fill-current" />
//                 </span>
//                 <input
//                   type="text"
//                   required
//                   placeholder="Enter your full address"
//                   value={address}
//                   onChange={(e) => setAddress(e.target.value)}
//                   className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
//                 />
//               </div>
//             </div>

//             {/* Select Delivery Area */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-1.5">
//                 Select Delivery Area <span className="text-red-600">*</span>
//               </label>
//               <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
//                 <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
//                   <Truck className="w-4 h-4 fill-current" />
//                 </span>
//                 <select
//                   value={deliveryZone}
//                   onChange={(e) => handleDeliveryZoneChange(e.target.value as DeliveryZone)}
//                   className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none cursor-pointer"
//                 >
//                   <option value="inside_dhaka">Inside Dhaka - {formatPrice(DELIVERY_RATES.inside_dhaka)}</option>
//                   <option value="outside_dhaka">Outside Dhaka - {formatPrice(DELIVERY_RATES.outside_dhaka)}</option>
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* Payment Method Section (Only Cash on delivery) */}
//           <div className="border-t border-gray-200 p-6 space-y-4">
//             <h3 className="text-sm font-bold text-gray-900">Payment Method</h3>

//             <div className="space-y-2">
//               <label className="flex items-center gap-2.5 text-sm font-bold text-gray-900 cursor-pointer">
//                 <input
//                   type="radio"
//                   name="paymentMethod"
//                   checked={paymentMethod === 'cod'}
//                   readOnly
//                   className="w-4 h-4 accent-[#FF5A00]"
//                 />
//                 <span>Cash on delivery</span>
//               </label>

//               <div className="bg-[#F9FAFB] border border-gray-200 px-4 py-3 text-xs text-gray-600 rounded-[2px]">
//                 Pay with cash upon delivery.
//               </div>
//             </div>

//             {/* 2nd Loading Spinner Location: Top of Privacy Text */}
//             <div className="pt-2 space-y-3">
//               {isUpdatingOrder && (
//                 <div className="flex justify-center py-1">
//                   <CheckoutLoader />
//                 </div>
//               )}

//               <p className="text-xs text-gray-500">
//                 Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our privacy policy.
//               </p>
//             </div>

//             <button
//               type="submit"
//               disabled={submitting || isUpdatingOrder}
//               className="w-full bg-[#FF5A00] hover:bg-[#e04f00] transition-colors text-white font-bold text-xs tracking-wider uppercase py-3.5 rounded-[2px] disabled:opacity-60"
//             >
//               {submitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
//             </button>
//           </div>
//         </div>

//         {/* Right Column: Order Information Table */}
//         <div className="lg:col-span-6 border border-gray-200 bg-white rounded-[2px] h-fit">
//           <div className="px-6 py-4 border-b border-gray-200">
//             <h2 className="text-base font-bold text-gray-900">Order Information</h2>
//           </div>

//           <div className="p-5">
//             {/* 1st Loading Spinner Location: Middle of Cart Table */}
//             <div className="relative border border-gray-200 rounded-[2px] overflow-x-auto">
//               {isUpdatingOrder && (
//                 <div className="absolute inset-0 z-10 bg-white/60 flex items-center justify-center">
//                   <CheckoutLoader />
//                 </div>
//               )}

//               <table
//                 className={`w-full border-collapse text-sm transition-opacity duration-200 ${isUpdatingOrder ? 'opacity-50 pointer-events-none' : 'opacity-100'
//                   }`}
//               >
//                 <thead>
//                   <tr className="bg-[#F3F4F6] border-b border-gray-200 text-gray-900 font-bold">
//                     <th className="py-3 px-3 text-center border-r border-gray-200 w-16">Delete</th>
//                     <th className="py-3 px-4 text-center border-r border-gray-200">Product</th>
//                     <th className="py-3 px-3 text-center border-r border-gray-200 w-32">Quantity</th>
//                     <th className="py-3 px-4 text-center w-24">Price</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-200">
//                   {items.map((item) => (
//                     <tr key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}>
//                       {/* Delete Button */}
//                       <td className="py-3 px-3 text-center border-r border-gray-200">
//                         <button
//                           type="button"
//                           onClick={() => void handleRemoveItem(item.productId, item.variant)}
//                           className="text-red-600 hover:text-red-700 inline-flex items-center justify-center p-1"
//                           aria-label="Delete item"
//                         >
//                           <Trash2 className="w-4 h-4 fill-current" />
//                         </button>
//                       </td>

//                       {/* Product Image + Name */}
//                       <td className="py-3 px-4 border-r border-gray-200">
//                         <div className="flex items-center gap-3">
//                           <img
//                             src={item.image}
//                             alt={item.title}
//                             className="w-12 h-12 object-contain border border-gray-200 p-1 shrink-0"
//                           />
//                           <div>
//                             <p className="text-gray-800 font-medium leading-snug">
//                               {item.title}
//                             </p>
//                             {item.variant && Object.keys(item.variant).length > 0 && (
//                               <p className="text-xs text-gray-500 mt-0.5">
//                                 {Object.entries(item.variant)
//                                   .map(([k, v]) => `${k}: ${v}`)
//                                   .join(', ')}
//                               </p>
//                             )}
//                           </div>
//                         </div>
//                       </td>

//                       {/* Quantity Stepper (- 1 +) */}
//                       <td className="py-3 px-3 border-r border-gray-200">
//                         <div className="inline-flex items-center border border-gray-300 rounded-[2px] mx-auto">
//                           <button
//                             type="button"
//                             disabled={item.quantity <= 1 || isUpdatingOrder}
//                             onClick={() =>
//                               void handleUpdateQty(
//                                 item.productId,
//                                 Math.max(1, item.quantity - 1),
//                                 item.variant
//                               )
//                             }
//                             className="w-7 h-7 bg-[#F3F4F6] hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700"
//                           >
//                             <Minus className="w-3 h-3" />
//                           </button>
//                           <span className="w-8 text-center text-xs font-semibold text-gray-900">
//                             {item.quantity}
//                           </span>
//                           <button
//                             type="button"
//                             disabled={item.quantity >= item.stock || isUpdatingOrder}
//                             onClick={() =>
//                               void handleUpdateQty(
//                                 item.productId,
//                                 Math.min(item.stock, item.quantity + 1),
//                                 item.variant
//                               )
//                             }
//                             className="w-7 h-7 bg-[#F3F4F6] hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700"
//                           >
//                             <Plus className="w-3 h-3" />
//                           </button>
//                         </div>
//                       </td>

//                       {/* Subtotal Price */}
//                       <td className="py-3 px-4 text-center font-bold text-gray-900">
//                         {formatPrice(item.unitPrice * item.quantity)}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>

//                 {/* Totals Rows */}
//                 <tfoot className="divide-y divide-gray-200 border-t border-gray-200 font-bold text-gray-900">
//                   <tr>
//                     <td colSpan={3} className="py-3 px-4 text-left">
//                       Subtotal
//                     </td>
//                     <td className="py-3 px-4 text-right">
//                       {formatPrice(subtotal)}
//                     </td>
//                   </tr>
//                   <tr>
//                     <td colSpan={3} className="py-3 px-4 text-left">
//                       Discount {couponCode ? `(${couponCode})` : ''}
//                     </td>
//                     <td className="py-3 px-4 text-right">
//                       {discountAmount > 0 ? `-${formatPrice(discountAmount)}` : formatPrice(0)}
//                     </td>
//                   </tr>
//                   <tr>
//                     <td colSpan={3} className="py-3 px-4 text-left">
//                       Delivery Charge
//                     </td>
//                     <td className="py-3 px-4 text-right">
//                       {formatPrice(deliveryCharge)}
//                     </td>
//                   </tr>
//                   <tr className="text-base">
//                     <td colSpan={3} className="py-3 px-4 text-left">
//                       Grand Total
//                     </td>
//                     <td className="py-3 px-4 text-right">
//                       {formatPrice(totalAmount)}
//                     </td>
//                   </tr>
//                 </tfoot>
//               </table>
//             </div>

//             {/* Orange Coupon Bar */}
//             <div className="mt-4 bg-[#FF5A00] p-2.5 rounded-[2px] flex items-center gap-2.5">
//               <input
//                 type="text"
//                 value={codeInput}
//                 onChange={(e) => setCodeInput(e.target.value)}
//                 placeholder="Apply Coupon"
//                 className="flex-1 bg-white px-3.5 py-2 text-sm text-gray-900 rounded-[2px] focus:outline-none"
//               />
//               <button
//                 type="button"
//                 disabled={applyingCoupon || isUpdatingOrder}
//                 onClick={handleApplyCoupon}
//                 className="px-6 py-2 border border-white text-white hover:bg-white hover:text-[#FF5A00] transition-colors text-xs font-bold uppercase rounded-full disabled:opacity-50"
//               >
//                 {applyingCoupon ? '...' : 'APPLY'}
//               </button>
//             </div>
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// }


import { Mail, MapPin, Minus, Phone, Plus, Trash2, Truck, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { EmptyState } from '../components/common/EmptyState.tsx';
import { useCart } from '../contexts/CartContext.tsx';
import { useUI } from '../contexts/UIContext.tsx';
import { useAuth } from '../hooks/useAuth.ts';
import { cartService, orderService } from '../services/storeService.ts';
import type { DeliveryZone, PaymentMethod } from '../types/store.types.ts';
import { extractApiError, formatPrice } from '../utils/formatters.ts';

const DELIVERY_RATES: Record<DeliveryZone, number> = {
  inside_dhaka: 60,
  outside_dhaka: 120,
};

function CheckoutLoader() {
  return (
    <div
      className="w-8 h-8 rounded-full bg-[#595959] relative animate-spin shadow-sm"
      aria-label="Updating..."
    >
      <span className="w-2.5 h-2.5 rounded-full bg-white absolute bottom-1.5 left-1/2 -translate-x-1/2" />
    </div>
  );
}

export function CheckoutPage() {
  const {
    items,
    subtotal,
    couponCode,
    discountAmount,
    updateQuantity,
    removeItem,
    setCoupon,
    clearCart,
  } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useUI();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('inside_dhaka');
  const [paymentMethod] = useState<PaymentMethod>('cod');
  const [submitting, setSubmitting] = useState(false);

  const [codeInput, setCodeInput] = useState(couponCode || '');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [isUpdatingOrder, setIsUpdatingOrder] = useState(false);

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
      <div className="max-w-7xl mx-auto sm:px-1 py-12">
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

  const handleDeliveryZoneChange = (zone: DeliveryZone) => {
    setIsUpdatingOrder(true);
    setDeliveryZone(zone);
    setTimeout(() => {
      setIsUpdatingOrder(false);
    }, 450);
  };

  const handleUpdateQty = async (
    productId: string,
    newQty: number,
    variant?: Record<string, string> | null
  ) => {
    setIsUpdatingOrder(true);
    try {
      await Promise.all([
        updateQuantity(productId, newQty, variant),
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]);
    } finally {
      setIsUpdatingOrder(false);
    }
  };

  const handleRemoveItem = async (
    productId: string,
    variant?: Record<string, string> | null
  ) => {
    setIsUpdatingOrder(true);
    try {
      await Promise.all([
        removeItem(productId, variant),
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]);
    } finally {
      setIsUpdatingOrder(false);
    }
  };

  const handleApplyCoupon = async () => {
    if (!codeInput.trim()) return;
    setApplyingCoupon(true);
    setIsUpdatingOrder(true);
    try {
      const res = await cartService.applyCoupon(codeInput.trim(), subtotal);
      setCoupon(res.code, res.discountAmount);
      showToast(`Coupon ${res.code} applied!`, 'success');
    } catch (err) {
      showToast(extractApiError(err, 'Invalid or inactive coupon'), 'error');
    } finally {
      setApplyingCoupon(false);
      setIsUpdatingOrder(false);
    }
  };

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {!isAuthenticated && (
        <p className="text-sm text-gray-600 mb-4">
          Checking out as a <strong>Guest</strong>.{' '}
          <Link to="/login" className="text-[#FF5A00] font-semibold underline">
            Log in
          </Link>{' '}
          if you want to save this order to your account.
        </p>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Customer Form + Payment + Place Order */}
        <div className="lg:col-span-6 border border-gray-200 bg-white rounded-[2px] overflow-hidden">
          <div className="bg-[#FF5A00] text-white px-4 sm:px-6 py-3.5 sm:py-4 font-bold text-sm">
            Complete your order by filling in the details and clicking the order button.
          </div>

          <div className="p-4 sm:p-6 space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">
                Full Name <span className="text-red-600">*</span>
              </label>
              <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
                <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
                  <User className="w-4 h-4 fill-current" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">
                Email Address {!isAuthenticated ? '(Optional)' : <span className="text-red-600">*</span>}
              </label>
              <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
                <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">
                Phone Number <span className="text-red-600">*</span>
              </label>
              <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
                <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
                  <Phone className="w-4 h-4 fill-current" />
                </span>
                <input
                  type="tel"
                  required
                  placeholder="Enter your mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Full Address */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">
                Full Address <span className="text-red-600">*</span>
              </label>
              <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
                <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
                  <MapPin className="w-4 h-4 fill-current" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter your full address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Select Delivery Area */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-1.5">
                Select Delivery Area <span className="text-red-600">*</span>
              </label>
              <div className="flex items-stretch border border-gray-300 rounded-[2px] overflow-hidden focus-within:border-[#FF5A00]">
                <span className="w-11 bg-[#F3F4F6] border-r border-gray-300 flex items-center justify-center text-gray-800 shrink-0">
                  <Truck className="w-4 h-4 fill-current" />
                </span>
                <select
                  value={deliveryZone}
                  onChange={(e) => handleDeliveryZoneChange(e.target.value as DeliveryZone)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white focus:outline-none cursor-pointer"
                >
                  <option value="inside_dhaka">Inside Dhaka - {formatPrice(DELIVERY_RATES.inside_dhaka)}</option>
                  <option value="outside_dhaka">Outside Dhaka - {formatPrice(DELIVERY_RATES.outside_dhaka)}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Payment Method Section */}
          <div className="border-t border-gray-200 p-4 sm:p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Payment Method</h3>

            <div className="space-y-2">
              <label className="flex items-center gap-2.5 text-sm font-bold text-gray-900 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  readOnly
                  className="w-4 h-4 accent-[#FF5A00]"
                />
                <span>Cash on delivery</span>
              </label>

              <div className="bg-[#F9FAFB] border border-gray-200 px-4 py-3 text-xs text-gray-600 rounded-[2px]">
                Pay with cash upon delivery.
              </div>
            </div>

            <div className="pt-2 space-y-3">
              {isUpdatingOrder && (
                <div className="flex justify-center py-1">
                  <CheckoutLoader />
                </div>
              )}

              <p className="text-xs text-gray-500">
                Your personal data will be used to process your order, support your experience throughout this website, and for other purposes described in our privacy policy.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || isUpdatingOrder}
              className="w-full bg-[#FF5A00] hover:bg-[#e04f00] transition-colors text-white font-bold text-xs tracking-wider uppercase py-3.5 rounded-[2px] disabled:opacity-60"
            >
              {submitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
            </button>
          </div>
        </div>

        {/* Right Column: Order Information */}
        <div className="lg:col-span-6 border border-gray-200 bg-white rounded-[2px] h-fit">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-base font-bold text-gray-900">Order Information</h2>
          </div>

          <div className="p-4 sm:p-5">
            <div className="relative border border-gray-200 rounded-[2px] overflow-hidden">
              {isUpdatingOrder && (
                <div className="absolute inset-0 z-10 bg-white/60 flex items-center justify-center">
                  <CheckoutLoader />
                </div>
              )}

              <div
                className={`transition-opacity duration-200 ${isUpdatingOrder ? 'opacity-50 pointer-events-none' : 'opacity-100'
                  }`}
              >
                {/* 1. Mobile Compact Order List (কোনো Horizontal Scroll ছাড়া) */}
                <div className="sm:hidden divide-y divide-gray-200">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}
                      className="p-3 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-12 h-12 object-contain border border-gray-200 p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-gray-800 leading-snug">
                            {item.title}
                          </p>
                          {item.variant && Object.keys(item.variant).length > 0 && (
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {Object.entries(item.variant)
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(', ')}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleRemoveItem(item.productId, item.variant)}
                          className="text-red-600 hover:text-red-700 p-1 shrink-0"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="inline-flex items-center border border-gray-300 rounded-[2px]">
                          <button
                            type="button"
                            disabled={item.quantity <= 1 || isUpdatingOrder}
                            onClick={() =>
                              void handleUpdateQty(
                                item.productId,
                                Math.max(1, item.quantity - 1),
                                item.variant
                              )
                            }
                            className="w-7 h-7 bg-[#F3F4F6] hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= item.stock || isUpdatingOrder}
                            onClick={() =>
                              void handleUpdateQty(
                                item.productId,
                                Math.min(item.stock, item.quantity + 1),
                                item.variant
                              )
                            }
                            className="w-7 h-7 bg-[#F3F4F6] hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-sm font-bold text-gray-900">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Mobile Totals Summary */}
                  <div className="divide-y divide-gray-200 bg-[#FAFAFA] text-xs font-bold text-gray-900">
                    <div className="flex justify-between px-3 py-2.5">
                      <span>Subtotal</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between px-3 py-2.5">
                      <span>Discount {couponCode ? `(${couponCode})` : ''}</span>
                      <span>
                        {discountAmount > 0 ? `-${formatPrice(discountAmount)}` : formatPrice(0)}
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2.5">
                      <span>Delivery Charge</span>
                      <span>{formatPrice(deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between px-3 py-3 text-sm bg-white">
                      <span>Grand Total</span>
                      <span>{formatPrice(totalAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Desktop & Tablet Table View */}
                <table className="hidden sm:table w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F3F4F6] border-b border-gray-200 text-gray-900 font-bold">
                      <th className="py-3 px-3 text-center border-r border-gray-200 w-16">Delete</th>
                      <th className="py-3 px-4 text-center border-r border-gray-200">Product</th>
                      <th className="py-3 px-3 text-center border-r border-gray-200 w-32">Quantity</th>
                      <th className="py-3 px-4 text-center w-24">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {items.map((item) => (
                      <tr key={`${item.productId}-${JSON.stringify(item.variant ?? {})}`}>
                        <td className="py-3 px-3 text-center border-r border-gray-200">
                          <button
                            type="button"
                            onClick={() => void handleRemoveItem(item.productId, item.variant)}
                            className="text-red-600 hover:text-red-700 inline-flex items-center justify-center p-1"
                            aria-label="Delete item"
                          >
                            <Trash2 className="w-4 h-4 fill-current" />
                          </button>
                        </td>

                        <td className="py-3 px-4 border-r border-gray-200">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-12 h-12 object-contain border border-gray-200 p-1 shrink-0"
                            />
                            <div>
                              <p className="text-gray-800 font-medium leading-snug">
                                {item.title}
                              </p>
                              {item.variant && Object.keys(item.variant).length > 0 && (
                                <p className="text-xs text-gray-500 mt-0.5">
                                  {Object.entries(item.variant)
                                    .map(([k, v]) => `${k}: ${v}`)
                                    .join(', ')}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3 border-r border-gray-200">
                          <div className="inline-flex items-center border border-gray-300 rounded-[2px] mx-auto">
                            <button
                              type="button"
                              disabled={item.quantity <= 1 || isUpdatingOrder}
                              onClick={() =>
                                void handleUpdateQty(
                                  item.productId,
                                  Math.max(1, item.quantity - 1),
                                  item.variant
                                )
                              }
                              className="w-7 h-7 bg-[#F3F4F6] hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-gray-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= item.stock || isUpdatingOrder}
                              onClick={() =>
                                void handleUpdateQty(
                                  item.productId,
                                  Math.min(item.stock, item.quantity + 1),
                                  item.variant
                                )
                              }
                              className="w-7 h-7 bg-[#F3F4F6] hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>

                        <td className="py-3 px-4 text-center font-bold text-gray-900">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot className="divide-y divide-gray-200 border-t border-gray-200 font-bold text-gray-900">
                    <tr>
                      <td colSpan={3} className="py-3 px-4 text-left">
                        Subtotal
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatPrice(subtotal)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="py-3 px-4 text-left">
                        Discount {couponCode ? `(${couponCode})` : ''}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {discountAmount > 0 ? `-${formatPrice(discountAmount)}` : formatPrice(0)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={3} className="py-3 px-4 text-left">
                        Delivery Charge
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatPrice(deliveryCharge)}
                      </td>
                    </tr>
                    <tr className="text-base">
                      <td colSpan={3} className="py-3 px-4 text-left">
                        Grand Total
                      </td>
                      <td className="py-3 px-4 text-right">
                        {formatPrice(totalAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Orange Coupon Bar */}
            <div className="mt-4 bg-[#FF5A00] p-2.5 rounded-[2px] flex items-center gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Apply Coupon"
                className="flex-1 min-w-0 bg-white px-3 py-2 text-sm text-gray-900 rounded-[2px] focus:outline-none"
              />
              <button
                type="button"
                disabled={applyingCoupon || isUpdatingOrder}
                onClick={handleApplyCoupon}
                className="px-4 sm:px-6 py-2 border border-white text-white hover:bg-white hover:text-[#FF5A00] transition-colors text-xs font-bold uppercase rounded-full disabled:opacity-50 shrink-0"
              >
                {applyingCoupon ? '...' : 'APPLY'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}