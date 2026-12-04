import { Link } from 'react-router-dom';
import type { Product } from '../../types/store.types.ts';
import { ProductGrid } from '../product/ProductGrid.tsx';

interface ProductSectionProps {
  title: string;
  viewAllTo?: string;
  products: Product[];
  isLoading?: boolean;
}

export function ProductSection({
  title,
  viewAllTo = '/shop',
  products,
  isLoading = false,
}: ProductSectionProps) {
  return (
    <section className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-8">
      <div className="flex items-center justify-between mb-5 border-b border-slate-200 pb-3">
        <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink mx-auto">
          {title}
        </h2>
        <Link
          to={viewAllTo}
          className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-3.5 py-1.5 rounded-[2px] shrink-0"
        >
          View More
        </Link>
      </div>
      <ProductGrid products={products} isLoading={isLoading} columns={5} />
    </section>
  );
}
