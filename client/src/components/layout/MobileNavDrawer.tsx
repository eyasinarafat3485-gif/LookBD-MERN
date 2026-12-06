// import { Link } from 'react-router-dom';
// import { useAuth } from '../../hooks/useAuth.ts';
// import { useUI } from '../../contexts/UIContext.tsx';
// import { Drawer } from '../common/Drawer.tsx';

// const MOBILE_LINKS = [
//   { to: '/', label: 'Home' },
//   { to: '/shop', label: 'Shop' },
//   { to: '/category/men', label: 'Men' },
//   { to: '/category/women', label: 'Women' },
//   { to: '/category/accessories', label: 'Accessories' },
//   { to: '/offer', label: 'Deals & Offers' },
//   { to: '/track-order', label: 'Track Order' },
//   { to: '/cart', label: 'Shopping Cart' },
// ];

// export function MobileNavDrawer() {
//   const { isMobileMenuOpen, setMobileMenuOpen } = useUI();
//   const { isAuthenticated, user } = useAuth();

//   return (
//     <Drawer
//       isOpen={isMobileMenuOpen}
//       onClose={() => setMobileMenuOpen(false)}
//       title="Menu"
//       position="left"
//     >
//       <nav className="p-4 space-y-1">
//         {MOBILE_LINKS.map((item) => (
//           <Link
//             key={item.to}
//             to={item.to}
//             onClick={() => setMobileMenuOpen(false)}
//             className="block px-3 py-2.5 rounded text-sm font-semibold text-ink hover:bg-surface-soft hover:text-primary"
//           >
//             {item.label}
//           </Link>
//         ))}
//         <div className="pt-4 mt-4 border-t border-slate-200 space-y-1">
//           {isAuthenticated ? (
//             <>
//               <Link
//                 to="/my-account"
//                 onClick={() => setMobileMenuOpen(false)}
//                 className="block px-3 py-2.5 rounded text-sm font-semibold text-primary"
//               >
//                 My Account ({user?.name})
//               </Link>
//               {user?.role === 'admin' && (
//                 <Link
//                   to="/admin"
//                   onClick={() => setMobileMenuOpen(false)}
//                   className="block px-3 py-2.5 rounded text-sm font-semibold text-ink"
//                 >
//                   Admin Dashboard
//                 </Link>
//               )}
//             </>
//           ) : (
//             <>
//               <Link
//                 to="/login"
//                 onClick={() => setMobileMenuOpen(false)}
//                 className="block px-3 py-2.5 rounded text-sm font-semibold text-ink hover:text-primary"
//               >
//                 Login
//               </Link>
//               <Link
//                 to="/register"
//                 onClick={() => setMobileMenuOpen(false)}
//                 className="block px-3 py-2.5 rounded text-sm font-semibold text-ink hover:text-primary"
//               >
//                 Register
//               </Link>
//             </>
//           )}
//         </div>
//       </nav>
//     </Drawer>
//   );
// }


import { useState, useEffect, FormEvent } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.ts';
import { useUI } from '../../contexts/UIContext.tsx';

const MOBILE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/category/men', label: 'Men' },
  { to: '/category/women', label: 'Women' },
  { to: '/category/accessories', label: 'Accessories' },
  { to: '/offer', label: 'Deals & Offers' },
  { to: '/track-order', label: 'Track Order' },
];

export function MobileNavDrawer() {
  const { isMobileMenuOpen, setMobileMenuOpen } = useUI();
  const { isAuthenticated, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    setMobileMenuOpen(false);
    setSearchQuery('');
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex transition-all duration-500 ${
        isMobileMenuOpen
          ? 'pointer-events-auto visible'
          : 'pointer-events-none invisible'
      }`}
    >
      {/* Smooth Backdrop */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        className={`fixed inset-0 bg-black/50 transition-opacity duration-500 ease-in-out ${
          isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Smooth Left-to-Right Sliding Drawer */}
      <div
        className={`relative z-10 flex flex-col w-[85%] max-w-[340px] h-full bg-white shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* 1. Top Orange Search Header */}
        <div className="bg-[#F2540A] p-2.5">
          <form
            onSubmit={handleSearch}
            className="flex items-center bg-white rounded-[3px] overflow-hidden h-10"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Products.."
              className="w-full px-3 text-sm text-gray-800 placeholder-gray-500 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="h-full px-3.5 bg-[#FCE8DF] text-gray-900 flex items-center justify-center hover:bg-[#fad8c9] transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </form>
        </div>

        {/* 2. Navigation Links */}
        <nav className="px-5 pt-4 pb-2 space-y-3.5 overflow-y-auto">
          {MOBILE_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block text-[15px] font-bold transition-colors ${
                  isActive
                    ? 'text-[#F2540A]'
                    : 'text-gray-900 hover:text-[#F2540A]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* 3. WhatsApp & Auth Action Buttons */}
          <div className="pt-4 space-y-3">
            <a
              href="https://wa.me/880134567145"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full bg-[#EEF9F0] text-[#0E7A2A] font-bold text-sm hover:bg-[#e1f5e5] transition-colors"
            >
              <span className="bg-[#16A34A] text-white p-1 rounded flex items-center justify-center">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z" />
                </svg>
              </span>
              <span>+880 134567145</span>
            </a>

            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to="/my-account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-[4px] bg-[#F2540A] text-white font-bold text-sm hover:bg-[#d94806] transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="10" r="3" />
                    <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
                  </svg>
                  <span>My Account ({user?.name})</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center w-full py-2 px-4 rounded-[4px] border border-gray-300 text-gray-800 font-semibold text-sm"
                  >
                    Admin Dashboard
                  </Link>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-[4px] bg-[#F2540A] text-white font-bold text-sm hover:bg-[#d94806] transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="10" r="3" />
                  <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
                </svg>
                <span>Login or Register</span>
              </Link>
            )}
          </div>
        </nav>

        {/* 4. Bottom-Right Close Button */}
        <div className="mt-auto p-4 flex justify-end">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close Menu"
            className="p-1.5 text-gray-900 hover:text-[#F2540A] transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default MobileNavDrawer;