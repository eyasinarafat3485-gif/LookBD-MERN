// import { Link } from 'react-router-dom';
// import type { Category } from '../../types/store.types.ts';

// interface CategoryCarouselProps {
//   categories: Category[];
//   isLoading?: boolean;
// }

// export function CategoryCarousel({
//   categories,
//   isLoading = false,
// }: CategoryCarouselProps) {
//   return (
//     <section className="max-w-7xl mx-auto sm:px-1 py-8">
//       <div className="flex items-center gap-4 mb-5">
//         <div className="flex-1 h-px bg-slate-300" />
//         <h2 className="text-lg sm:text-xl font-heading font-bold uppercase tracking-wide text-ink">
//           Product Categories
//         </h2>
//         <div className="flex-1 h-px bg-slate-300" />
//       </div>

//       {isLoading ? (
//         <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
//           {Array.from({ length: 7 }).map((_, idx) => (
//             <div
//               key={idx}
//               className="bg-white border border-slate-200 rounded-[2px] overflow-hidden animate-pulse"
//             >
//               <div className="w-full aspect-square bg-slate-200" />
//               <div className="h-8 bg-slate-300" />
//             </div>
//           ))}
//         </div>
//       ) : categories.length === 0 ? (
//         <p className="text-center text-sm text-ink-muted py-4">
//           No categories available.
//         </p>
//       ) : (
//         <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
//           {categories.map((cat) => (
//             <Link
//               key={cat._id}
//               to={`/category/${cat.slug === 'mens-clothing'
//                   ? 'men'
//                   : cat.slug === 'women-collection'
//                     ? 'women'
//                     : cat.slug
//                 }`}
//               className="group bg-white border border-primary rounded-[2px] overflow-hidden flex flex-col transition-all hover:shadow-sm"
//             >
//               <div className="w-full aspect-square overflow-hidden bg-white p-2 flex items-center justify-center">
//                 {cat.image?.url ? (
//                   <img
//                     src={cat.image.url}
//                     alt={cat.name}
//                     loading="lazy"
//                     className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
//                   />
//                 ) : (
//                   <span className="text-lg font-heading font-bold text-primary">
//                     {cat.name.slice(0, 2).toUpperCase()}
//                   </span>
//                 )}
//               </div>

//               <div className="bg-primary group-hover:bg-primary-hover text-white text-center py-2 px-2 text-xs sm:text-sm font-semibold transition-colors">
//                 {cat.name}
//               </div>
//             </Link>
//           ))}
//         </div>
//       )}
//     </section>
//   );
// }


// import { Link } from 'react-router-dom';
// import type { Category } from '../../types/store.types.ts';

// interface CategoryCarouselProps {
//   categories: Category[];
//   isLoading?: boolean;
// }

// export function CategoryCarousel({
//   categories,
//   isLoading = false,
// }: CategoryCarouselProps) {
//   return (
//     <section className="max-w-7xl mx-auto sm:px-1 py-8">
//       <div className="flex items-center gap-4 mb-5">
//         <div className="flex-1 h-px bg-slate-300" />
//         <h2 className="text-lg sm:text-xl font-heading font-bold uppercase tracking-wide text-ink">
//           Product Categories
//         </h2>
//         <div className="flex-1 h-px bg-slate-300" />
//       </div>

//       {isLoading ? (
//         <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
//           {Array.from({ length: 7 }).map((_, idx) => (
//             <div
//               key={idx}
//               className="bg-white border border-slate-200 rounded-[2px] overflow-hidden animate-pulse"
//             >
//               <div className="w-full aspect-square bg-slate-200" />
//               <div className="h-8 bg-slate-300" />
//             </div>
//           ))}
//         </div>
//       ) : categories.length === 0 ? (
//         <p className="text-center text-sm text-ink-muted py-4">
//           No categories available.
//         </p>
//       ) : (
//         <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
//           {categories.map((cat) => (
//             <Link
//               key={cat._id}
//               to={`/category/${cat.slug === 'mens-clothing' || cat.slug === 'mens-fashion'
//                 ? 'men'
//                 : cat.slug === 'women-collection' ||
//                   cat.slug === 'women-wear' ||
//                   cat.slug === 'womens-fashion'
//                   ? 'women'
//                   : cat.slug
//                 }`}
//               className="group bg-white border border-primary rounded-[2px] overflow-hidden flex flex-col transition-all hover:shadow-sm"
//             >
//               <div className="w-full aspect-square overflow-hidden bg-white p-2 flex items-center justify-center">
//                 {cat.image?.url ? (
//                   <img
//                     src={cat.image.url}
//                     alt={cat.name}
//                     loading="lazy"
//                     className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
//                   />
//                 ) : (
//                   <span className="text-lg font-heading font-bold text-primary">
//                     {cat.name.slice(0, 2).toUpperCase()}
//                   </span>
//                 )}
//               </div>

//               <div className="bg-primary group-hover:bg-primary-hover text-white text-center py-2 px-2 text-xs sm:text-sm font-semibold transition-colors">
//                 {cat.name}
//               </div>
//             </Link>
//           ))}
//         </div>
//       )}
//     </section>
//   );
// }


import { Link } from 'react-router-dom';
import type { Category } from '../../types/store.types.ts';

interface CategoryCarouselProps {
  categories: Category[];
  isLoading?: boolean;
}

export function CategoryCarousel({
  categories,
  isLoading = false,
}: CategoryCarouselProps) {
  return (
    <section className="max-w-7xl mx-auto sm:px-1 py-8">
      <div className="flex items-center gap-4 mb-5">
        <div className="flex-1 h-px bg-slate-300" />
        <h2 className="text-lg sm:text-xl font-heading font-bold uppercase tracking-wide text-ink">
          Product Categories
        </h2>
        <div className="flex-1 h-px bg-slate-300" />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-[2px] overflow-hidden animate-pulse"
            >
              <div className="w-full aspect-square bg-slate-200" />
              <div className="h-8 bg-slate-300" />
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <p className="text-center text-sm text-ink-muted py-4">
          No categories available.
        </p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug === 'mens-clothing' || cat.slug === 'mens-fashion'
                  ? 'men'
                  : cat.slug === 'women-collection' ||
                    cat.slug === 'women-wear' ||
                    cat.slug === 'womens-fashion'
                    ? 'women'
                    : cat.slug
                }`}
              className="group bg-white border border-primary rounded-[2px] overflow-hidden flex flex-col transition-all hover:shadow-sm"
            >
              <div className="w-full aspect-square overflow-hidden bg-white p-2 flex items-center justify-center">
                {cat.image?.url ? (
                  <img
                    src={cat.image.url}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-lg font-heading font-bold text-primary">
                    {cat.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </div>

              <div className="bg-primary group-hover:bg-primary-hover text-white text-center py-2 px-2 text-xs sm:text-sm font-semibold transition-colors">
                {cat.name}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}