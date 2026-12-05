import { useEffect, useState } from 'react';
import { CategoryCarousel } from '../components/home/CategoryCarousel.tsx';
import { CustomerReviews } from '../components/home/CustomerReviews.tsx';
import { HeroSlider } from '../components/home/HeroSlider.tsx';
import { LimitedOfferBanner } from '../components/home/LimitedOfferBanner.tsx';
import { ProductSection } from '../components/home/ProductSection.tsx';
import { TrustBadges } from '../components/home/TrustBadges.tsx';
import { catalogService } from '../services/catalogService.ts';
import type { Category, Product } from '../types/store.types.ts';

export function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [offerProducts, setOfferProducts] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadHomeData() {
      setIsLoading(true);
      try {
        const [catsRes, featuredRes, offersRes, recentRes] = await Promise.allSettled([
          catalogService.getCategories(),
          catalogService.getProducts({ featured: true, limit: 10 }),
          catalogService.getProducts({ offer: true, limit: 6 }),
          catalogService.getProducts({ sort: 'newest', limit: 10 }),
        ]);

        if (cancelled) return;
        if (catsRes.status === 'fulfilled') setCategories(catsRes.value);
        if (featuredRes.status === 'fulfilled') {
          setFeaturedProducts(featuredRes.value.products);
        }
        if (offersRes.status === 'fulfilled') {
          setOfferProducts(offersRes.value.products);
        }
        if (recentRes.status === 'fulfilled') {
          setRecentProducts(recentRes.value.products);
        }
        const allFailed =
          catsRes.status === 'rejected' &&
          featuredRes.status === 'rejected' &&
          offersRes.status === 'rejected' &&
          recentRes.status === 'rejected';
        setLoadError(
          allFailed
            ? 'Unable to load store catalog. Please verify the backend API and database connection.'
            : null
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadHomeData();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <HeroSlider />
      {loadError && (
        <div className=" max-w-7xl mx-auto sm:px-1 pt-6">
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded">
            {loadError}
          </div>
        </div>
      )}
      <CategoryCarousel categories={categories} isLoading={isLoading} />
      <ProductSection
        title="Featured Products"
        products={featuredProducts}
        isLoading={isLoading}
        hideViewMore
        autoScroll
      />
      <LimitedOfferBanner products={offerProducts} isLoading={isLoading} />
      <ProductSection
        title="Recent Products"
        viewAllTo="/shop?sort=newest"
        products={recentProducts}
        isLoading={isLoading}
      />
      <TrustBadges />
      <CustomerReviews />
    </div>
  );
}
