import type { Product } from '../../types/store.types.ts';
import { EmptyState } from '../common/EmptyState.tsx';
import { ProductCard } from './ProductCard.tsx';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  columns?: 3 | 4 | 5;
  emptyTitle?: string;
  emptyDescription?: string;
}

const GRID_COLS: Record<NonNullable<ProductGridProps['columns']>, string> = {
  3: 'grid-cols-2 sm:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
};

export function ProductGrid({
  products,
  isLoading = false,
  columns = 5,
  emptyTitle = 'No products found',
  emptyDescription = 'Products will appear here once catalog APIs and inventory are populated.',
}: ProductGridProps) {
  const colClass = GRID_COLS[columns];

  if (isLoading) {
    return (
      <div className={`grid ${colClass} gap-3 sm:gap-4`}>
        {Array.from({ length: columns === 3 ? 6 : 5 }).map((_, idx) => (
          <div
            key={idx}
            className="border border-slate-200 rounded-[2px] p-3 animate-pulse space-y-3"
          >
            <div className="aspect-square bg-slate-200 rounded-[2px]" />
            <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto" />
            <div className="h-4 bg-slate-200 rounded w-1/2 mx-auto" />
            <div className="h-9 bg-slate-200 rounded-[2px]" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={`grid ${colClass} gap-3 sm:gap-4`}>
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
