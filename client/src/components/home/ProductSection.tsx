import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types/store.types.ts';
import { ProductCard } from '../product/ProductCard.tsx';
import { ProductGrid } from '../product/ProductGrid.tsx';

interface ProductSectionProps {
  title: string;
  viewAllTo?: string;
  products: Product[];
  isLoading?: boolean;
  hideViewMore?: boolean;
  autoScroll?: boolean;
}

export function ProductSection({
  title,
  viewAllTo = '/shop',
  products,
  isLoading = false,
  hideViewMore = false,
  autoScroll = false,
}: ProductSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // সর্বোচ্চ ৪টি ডট দেখাবে
  const dotCount = Math.min(4, products.length);
  const activeDot = dotCount > 0 ? activeIndex % dotCount : 0;

  // ডানপাশের ডটে ক্লিক করলে ১টি করে পরের প্রোডাক্ট (Right-to-Left)
  // এবং বামপাশের ডটে ক্লিক করলে ১টি করে আগের প্রোডাক্ট (Left-to-Right) স্লাইড হবে
  const handleDotClick = (dotIdx: number) => {
    const container = scrollRef.current;
    if (!container || products.length <= 1) return;

    const firstCard = container.firstElementChild as HTMLElement | null;
    const gap = 16; // gap-4 (16px)
    const stepWidth = firstCard ? firstCard.offsetWidth + gap : 250;

    const isMovingRight = dotIdx >= activeDot;

    if (isMovingRight) {
      const nextIndex = (activeIndex + 1) % products.length;

      if (nextIndex === 0) {
        container.scrollTo({
          left: products.length * stepWidth,
          behavior: 'smooth',
        });
        setTimeout(() => {
          if (scrollRef.current) {
            scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
          }
        }, 450);
      } else {
        container.scrollTo({
          left: nextIndex * stepWidth,
          behavior: 'smooth',
        });
      }

      setActiveIndex(nextIndex);
    } else {
      const prevIndex = (activeIndex - 1 + products.length) % products.length;

      if (activeIndex === 0) {
        container.scrollTo({
          left: products.length * stepWidth,
          behavior: 'instant',
        });
        requestAnimationFrame(() => {
          container.scrollTo({
            left: prevIndex * stepWidth,
            behavior: 'smooth',
          });
        });
      } else {
        container.scrollTo({
          left: prevIndex * stepWidth,
          behavior: 'smooth',
        });
      }

      setActiveIndex(prevIndex);
    }
  };

  // প্রতি ২.৫ সেকেন্ড পরপর ডান থেকে বামে ১টি করে প্রোডাক্ট স্লাইড হবে
  useEffect(() => {
    if (!autoScroll || isLoading || products.length <= 1) return;

    const intervalId = setInterval(() => {
      if (isPaused) return;

      setActiveIndex((prev) => {
        const nextIndex = (prev + 1) % products.length;
        const container = scrollRef.current;

        if (container) {
          const firstCard = container.firstElementChild as HTMLElement | null;
          const gap = 16;
          const stepWidth = firstCard ? firstCard.offsetWidth + gap : 250;

          if (nextIndex === 0) {
            container.scrollTo({
              left: products.length * stepWidth,
              behavior: 'smooth',
            });
            setTimeout(() => {
              if (scrollRef.current) {
                scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
              }
            }, 450);
          } else {
            container.scrollTo({
              left: nextIndex * stepWidth,
              behavior: 'smooth',
            });
          }
        }

        return nextIndex;
      });
    }, 2500);

    return () => clearInterval(intervalId);
  }, [autoScroll, isLoading, products.length, isPaused]);

  const loopProducts =
    autoScroll && products.length > 0 ? [...products, ...products] : products;

  return (
    <section className="max-w-7xl mx-auto sm:px-1 py-8">
      {hideViewMore ? (
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-[1px] bg-slate-300" />
          <h2 className="text-lg sm:text-xl font-heading font-bold uppercase tracking-wide text-ink text-center shrink-0">
            {title}
          </h2>
          <div className="flex-1 h-[1px] bg-slate-300" />
        </div>
      ) : (
        <div className="bg-[#FDF2EC] px-4 py-4 mb-4 flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-heading font-bold text-ink">
            {title}
          </h2>
          <Link
            to={viewAllTo}
            className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-3.5 py-1.5 rounded-[2px] shrink-0"
          >
            View More
          </Link>
        </div>
      )}

      {autoScroll ? (
        isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-[2px] h-72 animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-center text-sm text-ink-muted py-6">
            No products available.
          </p>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            {/* ১ লাইনের Carousel */}
            <div
              ref={scrollRef}
              className="flex items-stretch gap-3 sm:gap-4 overflow-x-hidden select-none"
            >
              {loopProducts.map((product, index) => (
                <div
                  key={`${product._id}-${index}`}
                  className="w-[175px] sm:w-[215px] md:w-[238px] shrink-0"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            {dotCount > 1 && (
              <div className="flex items-center justify-center gap-2.5 mt-6">
                {Array.from({ length: dotCount }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => handleDotClick(idx)}
                    className={`w-2 h-2 rounded-full transition-colors duration-300 cursor-pointer ${activeDot === idx
                      ? 'bg-black'
                      : 'bg-slate-300 hover:bg-slate-400'
                      }`}
                  />
                ))}
              </div>
            )}
          </div>
        )
      ) : (
        <ProductGrid products={products} isLoading={isLoading} columns={5} />
      )}
    </section>
  );
}