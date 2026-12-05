import { Minus, Plus, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Pagination } from '../components/common/Pagination.tsx';
import { catalogService, type ProductQueryParams } from '../services/catalogService.ts';
import type { Category, PaginationMeta, Product } from '../types/store.types.ts';
import { formatPrice } from '../utils/formatters.ts';

interface ShopPageProps {
  offersOnly?: boolean;
}

// Helper to safely extract product image regardless of backend field name
function getProductImage(product: Product): string {
  const p = product as unknown as Record<string, unknown>;

  if (typeof p.thumbnail === 'string' && p.thumbnail) return p.thumbnail;
  if (typeof p.image === 'string' && p.image) return p.image;
  if (typeof p.coverImage === 'string' && p.coverImage) return p.coverImage;
  if (typeof p.featuredImage === 'string' && p.featuredImage) return p.featuredImage;
  if (typeof p.imageUrl === 'string' && p.imageUrl) return p.imageUrl;

  if (Array.isArray(p.images) && p.images.length > 0) {
    const first = p.images[0];

    if (typeof first === 'string') return first;

    if (
      first &&
      typeof first === 'object' &&
      'url' in first &&
      typeof first.url === 'string'
    ) {
      return first.url;
    }
  }

  return '';
}

// Helper to safely extract regular, sale, and range prices
function getProductPricing(product: Product) {
  const p = product as unknown as Record<string, unknown>;

  const toNum = (val: unknown): number | undefined => {
    if (typeof val === 'number' && !isNaN(val)) return val;

    if (
      typeof val === 'string' &&
      val.trim() !== '' &&
      !isNaN(Number(val))
    ) {
      return Number(val);
    }

    return undefined;
  };

  const regularPrice =
    toNum(p.basePrice) ??
    toNum(p.regularPrice) ??
    toNum(p.price) ??
    toNum(p.unitPrice) ??
    toNum(p.mrp) ??
    0;

  const salePrice =
    toNum(p.salePrice) ??
    toNum(p.discountPrice) ??
    toNum(p.offerPrice) ??
    toNum(p.sellingPrice);

  const minPrice = toNum(p.minPrice);
  const maxPrice = toNum(p.maxPrice);

  const hasRange =
    typeof minPrice === 'number' &&
    typeof maxPrice === 'number' &&
    minPrice !== maxPrice;

  const hasDiscount =
    typeof salePrice === 'number' &&
    salePrice > 0 &&
    salePrice < regularPrice;

  return {
    regularPrice,
    salePrice,
    minPrice,
    maxPrice,
    hasRange,
    hasDiscount,
    effectivePrice: hasDiscount ? salePrice! : regularPrice,
  };
}

export function ShopPage({ offersOnly = false }: ShopPageProps) {
  const { slug: categoryParam } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  // Men category page detection
  const isMenCategoryPage = categoryParam === 'men';
  const isWomenCategoryPage = categoryParam === 'women';
  const isAccessoriesCategoryPage = categoryParam === 'accessories';

  const isSpecialCategoryPage =
    isMenCategoryPage ||
    isWomenCategoryPage ||
    isAccessoriesCategoryPage;

  // URL slug to database category slug mapping
  const categorySlugMap: Record<string, string> = {
    men: 'mens-clothing',
    women: 'women-wear',
    accessories: 'accessories',
  };
  const selectedCategory =
    categorySlugMap[categoryParam || ''] ||
    categoryParam ||
    searchParams.get('category') ||
    '';

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: isSpecialCategoryPage ? 10 : 8,
    total: 0,
    totalPages: 1,
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Accordion states for sidebar sections
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    stock: true,
  });

  // URL Query States
  const search = searchParams.get('search') || '';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const stockParam = searchParams.get('stock') || '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  // Local Sidebar Filter States
  const [localSearch, setLocalSearch] = useState(search);
  const [localCategory, setLocalCategory] = useState(selectedCategory);
  const [localMinPrice, setLocalMinPrice] = useState(minPriceParam);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPriceParam);
  const [localStock, setLocalStock] = useState<string>(stockParam);

  // Product grid classes
  const productGridClass = isSpecialCategoryPage
    ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4'
    : 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4';

  useEffect(() => {
    setLocalSearch(search);
    setLocalCategory(selectedCategory);
    setLocalMinPrice(minPriceParam);
    setLocalMaxPrice(maxPriceParam);
    setLocalStock(stockParam);
  }, [search, selectedCategory, minPriceParam, maxPriceParam, stockParam]);

  // Load categories only for the normal Shop page
  useEffect(() => {
    if (isSpecialCategoryPage) return;

    void catalogService
      .getCategories()
      .then((cats) => setCategories(cats))
      .catch(() => setCategories([]));
  }, [isSpecialCategoryPage]);

  // Fetch products
  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setIsLoading(true);

      try {
        const queryParams = {
          search: search || undefined,
          category: selectedCategory || undefined,
          offer: offersOnly || undefined,
          page,
          limit: isSpecialCategoryPage ? 10 : 8,
          ...(minPriceParam ? { minPrice: Number(minPriceParam) } : {}),
          ...(maxPriceParam ? { maxPrice: Number(maxPriceParam) } : {}),
          ...(stockParam ? { stockStatus: stockParam } : {}),
        } as ProductQueryParams;

        const res = await catalogService.getProducts(queryParams);

        if (!cancelled) {
          setProducts(res.products);
          setMeta(res.meta);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
          setMeta({
            page,
            limit: isSpecialCategoryPage ? 10 : 8,
            total: 0,
            totalPages: 1,
          });
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [
    search,
    selectedCategory,
    offersOnly,
    page,
    minPriceParam,
    maxPriceParam,
    stockParam,
    isSpecialCategoryPage,
  ]);

  // Client-side price/stock refinement
  const displayedProducts = useMemo(() => {
    return products.filter((p) => {
      const { effectivePrice } = getProductPricing(p);

      if (minPriceParam && effectivePrice < Number(minPriceParam)) {
        return false;
      }

      if (maxPriceParam && effectivePrice > Number(maxPriceParam)) {
        return false;
      }

      const raw = p as unknown as Record<string, unknown>;

      const stockCount =
        typeof raw.stock === 'number'
          ? raw.stock
          : typeof raw.totalStock === 'number'
            ? raw.totalStock
            : 1;

      if (stockParam === 'in_stock' && stockCount <= 0) return false;
      if (stockParam === 'out_of_stock' && stockCount > 0) return false;

      return true;
    });
  }, [products, minPriceParam, maxPriceParam, stockParam]);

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

  const handleApplyFilter = (e?: FormEvent) => {
    if (e) e.preventDefault();

    updateQuery({
      search: localSearch.trim() || undefined,
      category: categoryParam ? undefined : localCategory || undefined,
      minPrice: localMinPrice.trim() || undefined,
      maxPrice: localMaxPrice.trim() || undefined,
      stock: localStock || undefined,
      page: 1,
    });

    setMobileFilterOpen(false);
  };

  const handleResetAll = () => {
    setLocalSearch('');
    setLocalCategory('');
    setLocalMinPrice('');
    setLocalMaxPrice('');
    setLocalStock('');
    setSearchParams({});
    setMobileFilterOpen(false);
  };

  const pageTitle = offersOnly
    ? 'Deals & Offers'
    : isMenCategoryPage
      ? 'Men'
      : isWomenCategoryPage
        ? 'Women'
        : isAccessoriesCategoryPage
          ? 'Accessories'
          : selectedCategory
            ? categories.find((c) => c.slug === selectedCategory)?.name ||
            selectedCategory.toUpperCase()
            : 'Shop';

  // Reusable Sidebar Filter Content (Normal Shop page only)
  const filterSidebarContent = (
    <form
      onSubmit={handleApplyFilter}
      className="bg-white border border-gray-200 rounded-2xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6"
    >
      {/* Search Products */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-3">
          Search Products
        </h3>

        <div className="flex items-center border border-gray-200 rounded-xl p-1.5 bg-white focus-within:border-gray-400">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Find your product..."
            className="w-full px-2.5 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none"
          />

          <button
            type="submit"
            className="w-9 h-9 rounded-lg bg-[#111111] hover:bg-black/85 text-white flex items-center justify-center shrink-0 transition-colors"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Categories Accordion */}
      <div className="border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={() =>
            setOpenSections((prev) => ({
              ...prev,
              categories: !prev.categories,
            }))
          }
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3"
        >
          <span>Categories</span>

          <span className="w-6 h-6 rounded-full bg-[#FFF0EB] text-[#FF5A00] flex items-center justify-center">
            {openSections.categories ? (
              <Minus className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        {openSections.categories && (
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {categories.map((cat) => {
              const isChecked = localCategory === cat.slug;
              const rawCat = cat as unknown as Record<string, unknown>;

              const count =
                typeof rawCat.productCount === 'number'
                  ? rawCat.productCount
                  : typeof rawCat.count === 'number'
                    ? rawCat.count
                    : undefined;

              return (
                <label
                  key={cat.slug}
                  className="flex items-center justify-between text-sm text-gray-700 cursor-pointer hover:text-black"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => {
                        const nextCat = isChecked ? '' : cat.slug;

                        setLocalCategory(nextCat);

                        if (!categoryParam) {
                          updateQuery({
                            category: nextCat || undefined,
                            page: 1,
                          });
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-300 accent-[#FF5A00] cursor-pointer"
                    />

                    <span
                      className={
                        isChecked ? 'font-semibold text-black' : ''
                      }
                    >
                      {cat.name}
                    </span>
                  </span>

                  {typeof count === 'number' && (
                    <span className="text-[11px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      ({count})
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Range Accordion */}
      <div className="border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={() =>
            setOpenSections((prev) => ({
              ...prev,
              price: !prev.price,
            }))
          }
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3"
        >
          <span>Price Range</span>

          <span className="w-6 h-6 rounded-full bg-[#FFF0EB] text-[#FF5A00] flex items-center justify-center">
            {openSections.price ? (
              <Minus className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        {openSections.price && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Min
              </label>

              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-gray-800">৳</span>

                <input
                  type="number"
                  min={0}
                  value={localMinPrice}
                  onChange={(e) => setLocalMinPrice(e.target.value)}
                  placeholder="0"
                  className="w-full px-2.5 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#FF5A00]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Max
              </label>

              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-gray-800">৳</span>

                <input
                  type="number"
                  min={0}
                  value={localMaxPrice}
                  onChange={(e) => setLocalMaxPrice(e.target.value)}
                  placeholder="1000+"
                  className="w-full px-2.5 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#FF5A00]"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stock Status Accordion */}
      <div className="border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={() =>
            setOpenSections((prev) => ({
              ...prev,
              stock: !prev.stock,
            }))
          }
          className="w-full flex items-center justify-between text-sm font-bold text-gray-900 mb-3"
        >
          <span>Stock Status</span>

          <span className="w-6 h-6 rounded-full bg-[#FFF0EB] text-[#FF5A00] flex items-center justify-center">
            {openSections.stock ? (
              <Minus className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        {openSections.stock && (
          <div className="space-y-2.5">
            <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={localStock === 'in_stock'}
                onChange={() =>
                  setLocalStock(
                    localStock === 'in_stock' ? '' : 'in_stock',
                  )
                }
                className="w-4 h-4 rounded border-gray-300 accent-[#FF5A00] cursor-pointer"
              />

              <span>In Stock</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={localStock === 'out_of_stock'}
                onChange={() =>
                  setLocalStock(
                    localStock === 'out_of_stock' ? '' : 'out_of_stock',
                  )
                }
                className="w-4 h-4 rounded border-gray-300 accent-[#FF5A00] cursor-pointer"
              />

              <span>Out of Stock</span>
            </label>
          </div>
        )}
      </div>

      {/* Apply Filter & Reset All Buttons */}
      <div className="border-t border-gray-100 pt-5 space-y-2.5">
        <button
          type="submit"
          className="w-full bg-[#FF5A00] hover:bg-[#e04f00] transition-colors text-white font-bold text-xs py-3 rounded-lg"
        >
          Apply Filter
        </button>

        <button
          type="button"
          onClick={handleResetAll}
          className="w-full bg-white hover:bg-gray-50 transition-colors text-gray-800 font-bold text-xs py-3 rounded-lg border border-gray-200 hover:border-orange-500 cursor-pointer hover:text-orange-500"
        >
          Reset All
        </button>
      </div>
    </form>
  );

  return (
    <div className="w-full bg-white">
      {/* Page Header */}
      <div className="w-full bg-[#FDF2EC] border-y border-orange-100 py-4 text-center mb-5 sm:mb-8">
        <h1 className="text-lg sm:text-2xl font-heading font-bold ">
          {pageTitle}
        </h1>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto sm:px-1 pb-14">
        {/* Mobile Filters Button - Normal Shop Only */}
        {!isSpecialCategoryPage && (
          <div className="flex lg:hidden items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF5A00] hover:bg-[#e04f00] text-white rounded-md text-xs font-bold shadow-sm transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        )}

        {/* Mobile Filter Drawer - Normal Shop Only */}
        {!isSpecialCategoryPage && mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden bg-black/50 flex justify-end">
            <div className="w-80 max-w-full bg-white h-full overflow-y-auto p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-base">Filters</span>

                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 text-gray-600 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {filterSidebarContent}
            </div>
          </div>
        )}

        {/* Main Layout */}
        <div
          className={
            isSpecialCategoryPage
              ? 'w-full'
              : 'grid grid-cols-1 lg:grid-cols-12 gap-7 items-start'
          }
        >
          {/* Desktop Filter Sidebar - Normal Shop Only */}
          {!isSpecialCategoryPage && (
            <aside className="hidden lg:block lg:col-span-3">
              {filterSidebarContent}
            </aside>
          )}

          {/* Product Grid Area */}
          <div className={isSpecialCategoryPage ? 'w-full' : 'lg:col-span-9'}>
            {isLoading ? (
              /* Loading Skeleton */
              <div className={productGridClass}>
                {Array.from({
                  length: isSpecialCategoryPage ? 10 : 12,
                }).map((_, idx) => (
                  <div
                    key={idx}
                    className="border border-gray-200 rounded-[4px] p-3 sm:p-4 animate-pulse space-y-3"
                  >
                    <div className="w-full h-36 sm:h-44 bg-gray-100 rounded" />
                    <div className="h-3.5 bg-gray-100 rounded w-3/4 mx-auto" />
                    <div className="h-3.5 bg-gray-100 rounded w-1/2 mx-auto" />
                    <div className="h-8 sm:h-9 bg-gray-200 rounded w-full" />
                  </div>
                ))}
              </div>
            ) : displayedProducts.length === 0 ? (
              /* Empty State */
              <div className="border border-gray-200 rounded-lg py-16 text-center">
                <p className="text-base font-bold text-gray-800 mb-1">
                  No products found
                </p>

                <p className="text-xs text-gray-500 mb-4">
                  {isSpecialCategoryPage
                    ? 'No products are available in this category yet.'
                    : 'Try adjusting your search or filter criteria.'}
                </p>

                {!isSpecialCategoryPage && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-5 py-2 bg-[#FF5A00] text-white text-xs font-bold rounded"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              /* Product Grid */
              <div className={productGridClass}>
                {displayedProducts.map((product, idx) => {
                  const rawProduct =
                    product as unknown as Record<string, unknown>;

                  const rawId = rawProduct.id ?? rawProduct._id;

                  const itemKey =
                    typeof rawId === 'string' || typeof rawId === 'number'
                      ? String(rawId)
                      : product.slug || String(idx);

                  const imgSrc = getProductImage(product);

                  const {
                    regularPrice,
                    salePrice,
                    minPrice,
                    maxPrice,
                    hasRange,
                    hasDiscount,
                  } = getProductPricing(product);

                  return (
                    <div
                      key={itemKey}
                      className="border border-gray-200 rounded-[4px] bg-white p-2.5 sm:p-3.5 flex flex-col justify-between hover:shadow-md transition-shadow"
                    >
                      {/* Product Image */}
                      <Link
                        to={`/product/${product.slug}`}
                        className="w-full h-36 sm:h-44 mb-2.5 sm:mb-3 flex items-center justify-center overflow-hidden"
                      >
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={product.title}
                            loading="lazy"
                            className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-50 flex items-center justify-center text-gray-400 text-xs">
                            No Image
                          </div>
                        )}
                      </Link>

                      {/* Product Info & Price */}
                      <div className="text-center flex-1 flex flex-col justify-between">
                        <Link
                          to={`/product/${product.slug}`}
                          className="text-xs sm:text-[13px] font-bold text-gray-900 hover:text-[#FF5A00] line-clamp-2 leading-snug mb-1.5"
                        >
                          {product.title}
                        </Link>

                        <div className="mb-2.5 sm:mb-3 text-xs sm:text-sm font-extrabold text-gray-900">
                          {hasRange ? (
                            <span>
                              {formatPrice(minPrice!)} – {formatPrice(maxPrice!)}
                            </span>
                          ) : hasDiscount ? (
                            <span className="inline-flex items-center gap-1.5 justify-center flex-wrap">
                              <span className="text-gray-400 line-through font-semibold text-[11px] sm:text-xs">
                                {formatPrice(regularPrice)}
                              </span>

                              <span>{formatPrice(salePrice!)}</span>
                            </span>
                          ) : (
                            <span>{formatPrice(regularPrice)}</span>
                          )}
                        </div>

                        {/* Shop Now Button */}
                        <Link
                          to={`/product/${product.slug}`}
                          className="w-full bg-[#FF5A00] hover:bg-[#e04f00] transition-colors text-white font-bold text-[11px] sm:text-xs py-2 sm:py-2.5 rounded-[3px] inline-flex items-center justify-center gap-1.5"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Shop Now</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {!isLoading && meta.totalPages > 1 && (
              <div className="mt-8">
                <Pagination
                  page={meta.page}
                  totalPages={meta.totalPages}
                  onPageChange={(nextPage) =>
                    updateQuery({ page: nextPage })
                  }
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
