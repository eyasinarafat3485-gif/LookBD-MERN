import { Facebook, Instagram, Phone, Twitter, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-primary text-white mt-16">
      <div className="w-full mx-auto px-1 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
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
            <li><Link to="/wishlist" className="hover:underline">Wishlist</Link></li>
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

      {/* Bottom Bar */}
      <div className="w-full mx-auto px-1">
        <div className="border-t border-dashed border-white/50 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/95">
          <p>© 2026 LookBD</p>
          <p>
            All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
