import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';
import { Pagination } from '../components/common/Pagination.tsx';
import { FilterDrawer } from '../components/product/FilterDrawer.tsx';
import { ProductGrid } from '../components/product/ProductGrid.tsx';
import { useUI } from '../contexts/UIContext.tsx';
import { catalogService, type ProductQueryParams } from '../services/catalogService.ts';
import type { Brand, Category, PaginationMeta, Product } from '../types/store.types.ts';

interface ShopPageProps {
  offersOnly?: boolean;
}

export function ShopPage({ offersOnly = false }: ShopPageProps) {
  const { slug: categoryParam } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isFilterDrawerOpen, setFilterDrawerOpen } = useUI();

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const selectedCategory = categoryParam || searchParams.get('category') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const sort =
    (searchParams.get('sort') as ProductQueryParams['sort']) || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    void Promise.allSettled([
      catalogService.getCategories(),
      catalogService.getBrands(),
    ]).then(([catRes, brandRes]) => {
      if (catRes.status === 'fulfilled') setCategories(catRes.value);
      if (brandRes.status === 'fulfilled') setBrands(brandRes.value);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      setIsLoading(true);
      try {
        const res = await catalogService.getProducts({
          search: search || undefined,
          category: selectedCategory || undefined,
          brand: selectedBrand || undefined,
          offer: offersOnly || undefined,
          sort,
          page,
          limit: 12,
        });
        if (!cancelled) {
          setProducts(res.products);
          setMeta(res.meta);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, [search, selectedCategory, selectedBrand, offersOnly, sort, page]);

  const updateQuery = (next: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(next)) {
      if (v === undefined || v === '') {
        params.delete(k);
      } else {
        params.set(k, String(v));
      }
    }
    setSearchParams(params);
  };

  const pageTitle = offersOnly
    ? 'Deals & Offers'
    : selectedCategory
      ? categories.find((c) => c.slug === selectedCategory)?.name ||
        selectedCategory.toUpperCase()
      : 'Shop';

  return (
    <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
            {pageTitle}
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Showing {products.length} of {meta.total} products
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilterDrawerOpen(true)}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filter Products
          </Button>

          <select
            value={sort}
            onChange={(e) => updateQuery({ sort: e.target.value, page: 1 })}
            className="px-3 py-2 border border-slate-300 rounded-[2px] text-sm bg-white focus:outline-none focus:border-primary"
            aria-label="Sort products"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <ProductGrid products={products} isLoading={isLoading} />

      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        onPageChange={(nextPage) => updateQuery({ page: nextPage })}
      />

      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        search={search}
        selectedCategory={selectedCategory}
        selectedBrand={selectedBrand}
        categories={categories}
        brands={brands}
        onApply={(f) =>
          updateQuery({
            search: f.search,
            category: categoryParam ? undefined : f.category,
            brand: f.brand,
            page: 1,
          })
        }
        onReset={() => {
          setSearchParams({});
          setFilterDrawerOpen(false);
        }}
      />
    </div>
  );
}
