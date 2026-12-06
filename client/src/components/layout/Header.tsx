// import { Menu, Search, ShoppingBag, User } from 'lucide-react';
// import { Link, NavLink } from 'react-router-dom';
// import { useAuth } from '../../hooks/useAuth.ts';
// import { useCart } from '../../contexts/CartContext.tsx';
// import { useUI } from '../../contexts/UIContext.tsx';

// const NAV_LINKS = [
//   { to: '/', label: 'Home' },
//   { to: '/shop', label: 'Shop' },
//   { to: '/category/men', label: 'Men' },
//   { to: '/category/women', label: 'Women' },
//   { to: '/category/accessories', label: 'Accessories' },
//   { to: '/offer', label: 'Deals & Offers' },
//   { to: '/track-order', label: 'Track Order' },
// ];

// export function Header() {
//   const { isAuthenticated } = useAuth();
//   const { itemCount, setDrawerOpen } = useCart();
//   const { setSearchModalOpen, setMobileMenuOpen } = useUI();

//   return (
//     <header className="relative bg-primary text-white shadow-sm">
//       <div className="max-w-7xl mx-auto px-1 sm:px-1 h-16 flex items-center justify-between gap-4">
//         {/* Mobile Hamburger */}
//         <button
//           type="button"
//           onClick={() => setMobileMenuOpen(true)}
//           className="lg:hidden p-2 -ml-2 text-white hover:opacity-85"
//           aria-label="Open menu"
//         >
//           <Menu className="w-6 h-6" />
//         </button>

//         {/* Brand Logo */}
//         <Link to="/" className="flex items-center shrink-0">
//           <img
//             src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-1.png"
//             alt="LookBD"
//             className="h-8 sm:h-9 w-auto object-contain"
//           />
//         </Link>

//         {/* Desktop Center Navigation */}
//         <nav className="hidden lg:flex items-center gap-8">
//           {NAV_LINKS.map((link) => (
//             <NavLink
//               key={link.to}
//               to={link.to}
//               end={link.to === '/'}
//               className={({ isActive }) =>
//                 `text-[17px] font-medium transition-opacity ${isActive
//                   ? 'text-white underline underline-offset-4'
//                   : 'text-white/95 hover:text-white hover:opacity-85'
//                 }`
//               }
//             >
//               {link.label}
//             </NavLink>
//           ))}
//         </nav>

//         {/* Right Actions */}
//         <div className="flex items-center gap-2 sm:gap-3.5">
//           <button
//             type="button"
//             onClick={() => setSearchModalOpen(true)}
//             className="p-2 text-white hover:opacity-85 transition-opacity"
//             aria-label="Search products"
//           >
//             <Search className="w-5 h-5" />
//           </button>

//           <Link
//             to={isAuthenticated ? '/my-account' : '/login'}
//             className="inline-flex items-center p-2 text-white hover:opacity-85 transition-opacity"
//             aria-label="My Account"
//           >
//             <User className="w-5 h-5" />
//           </Link>

//           <button
//             type="button"
//             onClick={() => setDrawerOpen(true)}
//             className="relative inline-flex items-center p-2 text-white hover:opacity-85 transition-opacity"
//             aria-label="Open cart"
//           >
//             <ShoppingBag className="w-5 h-5" />
//             {itemCount > 0 && (
//               <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
//                 {itemCount}
//               </span>
//             )}
//           </button>
//         </div>
//       </div>
//     </header>
//   );
// }


import { Menu, Search, ShoppingBag, User } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.ts';
import { useCart } from '../../contexts/CartContext.tsx';
import { useUI } from '../../contexts/UIContext.tsx';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/category/men', label: 'Men' },
  { to: '/category/women', label: 'Women' },
  { to: '/category/accessories', label: 'Accessories' },
  { to: '/offer', label: 'Deals & Offers' },
  { to: '/track-order', label: 'Track Order' },
];

export function Header() {
  const { isAuthenticated } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const { setSearchModalOpen, setMobileMenuOpen } = useUI();

  return (
    <header className="relative bg-primary text-white shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-4">
        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden p-2 -ml-2 text-white hover:opacity-85"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Brand Logo */}
        <Link to="/" className="flex items-center shrink-0">
          <img
            src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-1.png"
            alt="LookBD"
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </Link>

        {/* Desktop Center Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-[17px] font-medium transition-opacity ${
                  isActive
                    ? 'text-white underline underline-offset-4'
                    : 'text-white/95 hover:text-white hover:opacity-85'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {/* Desktop Only: Search */}
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="hidden lg:inline-flex items-center p-2 text-white hover:opacity-85 transition-opacity"
            aria-label="Search products"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Desktop Only: Profile / Account */}
          <Link
            to={isAuthenticated ? '/my-account' : '/login'}
            className="hidden lg:inline-flex items-center p-2 text-white hover:opacity-85 transition-opacity"
            aria-label="My Account"
          >
            <User className="w-5 h-5" />
          </Link>

          {/* Both Mobile & Desktop: Shopping Cart */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative inline-flex items-center p-2 text-white hover:opacity-85 transition-opacity"
            aria-label="Open cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}