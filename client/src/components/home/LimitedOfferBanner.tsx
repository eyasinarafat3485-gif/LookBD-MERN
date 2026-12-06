import { Link } from 'react-router-dom';
import type { Product } from '../../types/store.types.ts';
import { ProductGrid } from '../product/ProductGrid.tsx';

interface LimitedOfferBannerProps {
  products: Product[];
  isLoading?: boolean;
}

export function LimitedOfferBanner({
  products,
  isLoading = false,
}: LimitedOfferBannerProps) {
  return (
    <section className=" max-w-7xl mx-auto sm:px-1 py-8">
      <div className="bg-[#FDF2EC] px-4 py-4 mb-4 flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-heading font-bold text-ink">
          Limited Offers
        </h2>
        <Link
          to="/offer"
          className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-3.5 py-1.5 rounded-[2px]"
        >
          View More
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2.25fr] gap-3 items-stretch">
        {/* <Link
          to="/offer"
          className="block rounded-[2px] overflow-hidden border border-slate-200 h-full"
        >
          <img
            src="https://lookbd.borbila.net/wp-content/uploads/2026/05/Blue-White-Minimalist-9.9-Super-Sale-Instagram-Story-scaled.jpg"
            alt="Limited Offers Banner"
            loading="lazy"
            className="w-full h-full object-cover hover:scale-[1.02] transition-transform"
          />
        </Link> */}

        <Link
          to="/offer"
          className="relative block w-full rounded-[2px] overflow-hidden border border-slate-200 bg-[#EFEFEF] lg:h-full group"
        >
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 w-full h-[9%] bg-[#EFEFEF] z-10 pointer-events-none"
          />

          <img
            src="https://lookbd.borbila.net/wp-content/uploads/2026/05/Blue-White-Minimalist-9.9-Super-Sale-Instagram-Story-scaled.jpg"
            alt="Limited Offers Banner"
            loading="lazy"
            className="w-full h-auto lg:h-full object-contain lg:object-cover group-hover:scale-[1.02] transition-transform"
          />
        </Link>
        <div>
          <ProductGrid
            products={products.slice(0, 6)}
            isLoading={isLoading}
            columns={3}
          />
        </div>
      </div>
    </section>
  );
}


