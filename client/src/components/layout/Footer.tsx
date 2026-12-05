// import { Facebook, Instagram, Phone, Twitter, Youtube } from 'lucide-react';
// import { Link } from 'react-router-dom';

// export function Footer() {
//   return (
//     <footer className="bg-primary text-white mt-16">
//       <div className=" max-w-7xl mx-auto px-1 sm:px-2 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
//         {/* Brand Column */}
//         <div>
//           <Link to="/" className="inline-block mb-3">
//             <img
//               src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-1.png"
//               alt="LookBD"
//               className="h-9 w-auto object-contain"
//             />
//           </Link>
//           <p className="text-sm text-white/90 leading-relaxed mb-5">
//             Your trusted online fashion store for stylish and quality everyday
//             essentials. We deliver premium fashion products at affordable prices
//             with fast and reliable delivery service.
//           </p>
//           <a
//             href="tel:+8801793023820"
//             className="inline-flex items-center gap-2 bg-primary-hover hover:bg-black/20 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
//           >
//             <Phone className="w-4 h-4" />
//             +88 01793-023820
//           </a>
//         </div>

//         {/* Quick Links */}
//         <div>
//           <h2 className="text-base font-heading font-bold mb-4 text-white">
//             Quick Links
//           </h2>
//           <ul className="space-y-2 text-sm text-white/90">
//             <li><Link to="/" className="hover:underline">Home</Link></li>
//             <li><Link to="/shop" className="hover:underline">Shop</Link></li>
//             <li><Link to="/offer" className="hover:underline">Offers</Link></li>
//             <li><Link to="/category/men" className="hover:underline">Men</Link></li>
//             <li><Link to="/category/women" className="hover:underline">Women</Link></li>
//           </ul>
//         </div>

//         {/* Customer Support */}
//         <div>
//           <h2 className="text-base font-heading font-bold mb-4 text-white">
//             Customer Support
//           </h2>
//           <ul className="space-y-2 text-sm text-white/90">
//             <li><Link to="/my-account" className="hover:underline">My Account</Link></li>
//             <li><Link to="/track-order" className="hover:underline">Track Order</Link></li>
//             <li><Link to="/cart" className="hover:underline">Shopping Cart</Link></li>
//             <li><Link to="/checkout" className="hover:underline">Checkout</Link></li>
//           </ul>
//         </div>

//         {/* Stay Connected */}
//         <div>
//           <h2 className="text-base font-heading font-bold mb-4 text-white">
//             Stay Connected
//           </h2>
//           <div className="flex items-center gap-2.5 mb-5">
//             {[
//               { label: 'Facebook', Icon: Facebook },
//               { label: 'Twitter', Icon: Twitter },
//               { label: 'Youtube', Icon: Youtube },
//               { label: 'Instagram', Icon: Instagram },
//             ].map(({ label, Icon }) => (
//               <a
//                 key={label}
//                 href="#top"
//                 aria-label={label}
//                 className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center hover:scale-105 transition-transform"
//               >
//                 <Icon className="w-4 h-4" />
//               </a>
//             ))}
//           </div>
//           <img
//             src="https://lookbd.borbila.net/wp-content/uploads/2026/05/paywith_ssl.png"
//             alt="Pay with SSLCommerz"
//             className="w-full max-w-[240px] h-auto object-contain rounded-[2px]"
//           />
//         </div>
//       </div>

//       {/* Bottom Bar */}
//       <div className="max-w-7xl mx-auto sm:px-1">
//         <div className="border-t border-dashed border-white/50 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/95">
//           <p>© 2026 LookBD</p>
//           <p>
//             All rights reserved.
//           </p>
//         </div>
//       </div>
//     </footer>
//   );
// }


// import { Facebook, Instagram, Phone, Twitter, Youtube } from 'lucide-react';
// import { Link } from 'react-router-dom';

// export function Footer() {
//   return (
//     <footer className="bg-primary text-white mt-12 sm:mt-16">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 sm:py-12 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 sm:gap-8">
//         {/* Brand Column (মোবাইলে সেন্টার-অ্যালাইনড, ডেস্কটপে বাম-অ্যালাইনড) */}
//         <div className="col-span-2 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left">
//           <Link to="/" className="inline-block mb-3">
//             <img
//               src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-1.png"
//               alt="LookBD"
//               className="h-9 w-auto object-contain"
//             />
//           </Link>
//           <p className="text-xs sm:text-sm text-white/95 leading-relaxed mb-5 max-w-md lg:max-w-none">
//             Your trusted online fashion store for stylish and quality everyday
//             essentials. We deliver premium fashion products at affordable prices
//             with fast and reliable delivery service.
//           </p>
//           <a
//             href="tel:+8801793023820"
//             className="inline-flex items-center justify-center gap-2 bg-primary-hover hover:bg-black/20 text-white px-7 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors"
//           >
//             <Phone className="w-4 h-4" />
//             +88 01793-023820
//           </a>
//         </div>

//         {/* Quick Links (মোবাইলে বাম কলাম, নিচে সাদা দাগসহ) */}
//         <div className="col-span-1">
//           <h2 className="text-sm sm:text-base font-heading font-bold pb-2 mb-3 sm:mb-4 text-white border-b border-white/40 lg:border-none lg:pb-0">
//             Quick Links
//           </h2>
//           <ul className="space-y-2 text-xs sm:text-sm text-white/95">
//             <li><Link to="/" className="hover:underline">Home</Link></li>
//             <li><Link to="/shop" className="hover:underline">Shop</Link></li>
//             <li><Link to="/offer" className="hover:underline">Offers</Link></li>
//             <li><Link to="/category/men" className="hover:underline">Men</Link></li>
//             <li><Link to="/category/women" className="hover:underline">Women</Link></li>
//           </ul>
//         </div>

//         {/* Customer Support (মোবাইলে ডান কলাম, নিচে সাদা দাগসহ) */}
//         <div className="col-span-1">
//           <h2 className="text-sm sm:text-base font-heading font-bold pb-2 mb-3 sm:mb-4 text-white border-b border-white/40 lg:border-none lg:pb-0">
//             Customer Support
//           </h2>
//           <ul className="space-y-2 text-xs sm:text-sm text-white/95">
//             <li><Link to="/my-account" className="hover:underline">My Account</Link></li>
//             <li><Link to="/track-order" className="hover:underline">Track Order</Link></li>
//             <li><Link to="/cart" className="hover:underline">Shopping Cart</Link></li>
//             <li><Link to="/checkout" className="hover:underline">Checkout</Link></li>
//           </ul>
//         </div>

//         {/* Stay Connected (মোবাইলে পুরোটা সেন্টার-অ্যালাইনড, ডেস্কটপে ৪র্থ কলাম) */}
//         <div className="col-span-2 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left pt-1 lg:pt-0">
//           <h2 className="text-base font-heading font-bold mb-3 sm:mb-4 text-white">
//             Stay Connected
//           </h2>
//           <div className="flex items-center justify-center lg:justify-start gap-2.5 mb-5">
//             {[
//               { label: 'Facebook', Icon: Facebook },
//               { label: 'Twitter', Icon: Twitter },
//               { label: 'Youtube', Icon: Youtube },
//               { label: 'Instagram', Icon: Instagram },
//             ].map(({ label, Icon }) => (
//               <a
//                 key={label}
//                 href="#top"
//                 aria-label={label}
//                 className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center hover:scale-105 transition-transform"
//               >
//                 <Icon className="w-4 h-4" />
//               </a>
//             ))}
//           </div>
//           <img
//             src="https://lookbd.borbila.net/wp-content/uploads/2026/05/paywith_ssl.png"
//             alt="Pay with SSLCommerz"
//             className="w-full max-w-[230px] sm:max-w-[240px] h-auto object-contain rounded-[2px]"
//           />
//         </div>
//       </div>

//       {/* Bottom Bar */}
//       <div className="max-w-7xl mx-auto px-4 sm:px-6">
//         <div className="border-t border-white/40 py-3.5 sm:py-4 flex items-center justify-between gap-2 text-xs text-white/95">
//           <p>© 2026 LookBD</p>
//           <p>All rights reserved.</p>
//         </div>
//       </div>
//     </footer>
//   );
// }


import { ChevronDown, Facebook, Instagram, Phone, Twitter, Youtube } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
  const [openSection, setOpenSection] = useState<'quick' | 'support' | null>(null);

  const toggleSection = (section: 'quick' | 'support') => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  return (
    <footer className="bg-primary text-white mt-12 sm:mt-16">
      <div className="max-w-7xl mx-auto px-2 sm:px-1 py-8 sm:py-12">
        {/* 1. Mobile Compact App-Style Footer (শুধু মোবাইলে দেখাবে) */}
        <div className="lg:hidden space-y-6">
          {/* Top Brand & Hotline Card */}
          <div className="text-center space-y-3">
            <Link to="/" className="inline-block">
              <img
                src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-1.png"
                alt="LookBD"
                className="h-8 w-auto object-contain mx-auto"
              />
            </Link>
            <p className="text-xs text-white/90 leading-relaxed max-w-sm mx-auto">
              Your trusted online fashion store for stylish and quality everyday
              essentials at affordable prices.
            </p>
            <div className="pt-1">
              <a
                href="tel:+8801793023820"
                className="inline-flex items-center gap-2 bg-black/20 hover:bg-black/30 border border-white/20 text-white px-5 py-2 rounded-full text-xs font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                +88 01793-023820
              </a>
            </div>
          </div>

          {/* Collapsible Accordion Links */}
          <div className="border-y border-white/25 divide-y divide-white/25">
            {/* Quick Links Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleSection('quick')}
                className="w-full py-3.5 flex items-center justify-between text-left text-sm font-heading font-bold text-white"
              >
                <span>Quick Links</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${openSection === 'quick' ? 'rotate-180' : ''
                    }`}
                />
              </button>
              {openSection === 'quick' && (
                <ul className="pb-3.5 grid grid-cols-2 gap-2 text-xs text-white/90">
                  <li><Link to="/" className="block py-1 hover:underline">Home</Link></li>
                  <li><Link to="/shop" className="block py-1 hover:underline">Shop</Link></li>
                  <li><Link to="/offer" className="block py-1 hover:underline">Offers</Link></li>
                  <li><Link to="/category/men" className="block py-1 hover:underline">Men</Link></li>
                  <li><Link to="/category/women" className="block py-1 hover:underline">Women</Link></li>
                </ul>
              )}
            </div>

            {/* Customer Support Accordion */}
            <div>
              <button
                type="button"
                onClick={() => toggleSection('support')}
                className="w-full py-3.5 flex items-center justify-between text-left text-sm font-heading font-bold text-white"
              >
                <span>Customer Support</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${openSection === 'support' ? 'rotate-180' : ''
                    }`}
                />
              </button>
              {openSection === 'support' && (
                <ul className="pb-3.5 grid grid-cols-2 gap-2 text-xs text-white/90">
                  <li><Link to="/my-account" className="block py-1 hover:underline">My Account</Link></li>
                  <li><Link to="/track-order" className="block py-1 hover:underline">Track Order</Link></li>
                  <li><Link to="/cart" className="block py-1 hover:underline">Shopping Cart</Link></li>
                  <li><Link to="/checkout" className="block py-1 hover:underline">Checkout</Link></li>
                </ul>
              )}
            </div>
          </div>

          {/* Social & Payment Strip */}
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="flex items-center gap-3">
              {[
                { label: 'Facebook', Icon: Facebook },
                { label: 'Twitter', Icon: Twitter },
                { label: 'Youtube', Icon: Youtube },
                { label: 'Instagram', Icon: Instagram },
              ].map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#top"
                  aria-label={label}
                  className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center shadow-xs active:scale-95 transition-transform"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>

            <div className="bg-white/95 px-3 py-2 rounded-[4px] shadow-xs">
              <img
                src="https://lookbd.borbila.net/wp-content/uploads/2026/05/paywith_ssl.png"
                alt="Pay with SSLCommerz"
                className="w-full max-w-[230px] h-auto object-contain"
              />
            </div>
          </div>
        </div>

        {/* 2. Desktop Layout (ডেস্কটপে হুবহু আগের মতোই থাকবে) */}
        <div className="hidden lg:grid lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-block mb-3">
              <img
                src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-1.png"
                alt="LookBD"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-white/90 leading-relaxed mb-5">
              Your trusted online fashion store for stylish and quality everyday
              essentials. We deliver premium fashion products at affordable prices
              with fast and reliable delivery service.
            </p>
            <a
              href="tel:+8801793023820"
              className="inline-flex items-center gap-2 bg-primary-hover hover:bg-black/20 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4" />
              +88 01793-023820
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-base font-heading font-bold mb-4 text-white">
              Quick Links
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li><Link to="/" className="hover:underline">Home</Link></li>
              <li><Link to="/shop" className="hover:underline">Shop</Link></li>
              <li><Link to="/offer" className="hover:underline">Offers</Link></li>
              <li><Link to="/category/men" className="hover:underline">Men</Link></li>
              <li><Link to="/category/women" className="hover:underline">Women</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h2 className="text-base font-heading font-bold mb-4 text-white">
              Customer Support
            </h2>
            <ul className="space-y-2 text-sm text-white/90">
              <li><Link to="/my-account" className="hover:underline">My Account</Link></li>
              <li><Link to="/track-order" className="hover:underline">Track Order</Link></li>
              <li><Link to="/cart" className="hover:underline">Shopping Cart</Link></li>
              <li><Link to="/checkout" className="hover:underline">Checkout</Link></li>
            </ul>
          </div>

          {/* Stay Connected */}
          <div>
            <h2 className="text-base font-heading font-bold mb-4 text-white">
              Stay Connected
            </h2>
            <div className="flex items-center gap-2.5 mb-5">
              {[
                { label: 'Facebook', Icon: Facebook },
                { label: 'Twitter', Icon: Twitter },
                { label: 'Youtube', Icon: Youtube },
                { label: 'Instagram', Icon: Instagram },
              ].map(({ label, Icon }) => (
                <a
                  key={label}
                  href="#top"
                  aria-label={label}
                  className="w-8 h-8 rounded-full bg-white text-primary flex items-center justify-center hover:scale-105 transition-transform"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <img
              src="https://lookbd.borbila.net/wp-content/uploads/2026/05/paywith_ssl.png"
              alt="Pay with SSLCommerz"
              className="w-full max-w-[240px] h-auto object-contain rounded-[2px]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-2 sm:px-1">
        <div className="border-t border-white/25 py-3.5 sm:py-4 flex items-center justify-between gap-2 text-xs text-white/95">
          <p>© 2026 LookBD</p>
          <p>All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}