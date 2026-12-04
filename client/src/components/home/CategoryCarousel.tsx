import { Link } from 'react-router-dom';
import type { Category } from '../../types/store.types.ts';

const FALLBACK_CATEGORIES = [
  {
    name: 'Women',
    slug: 'women',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/2-4.jpg',
  },
  {
    name: 'Wallet',
    slug: 'wallet',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/2-5.jpg',
  },
  {
    name: 'Sunglasses',
    slug: 'sunglasses',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/1-4.jpg',
  },
  {
    name: 'Scarf',
    slug: 'scarf',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/1-3.jpg',
  },
  {
    name: 'Men',
    slug: 'men',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/2-6.jpg',
  },
  {
    name: 'Bag',
    slug: 'bag',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/0001__DSC5788_efy9xvz.jpg',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    img: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/3.jpg',
  },
];

export function CategoryCarousel({ categories }: { categories: Category[] }) {
  const items =
    categories.length > 0
      ? categories.map((c) => ({
          id: c._id,
          name: c.name,
          slug: c.slug,
          img:
            c.image?.url ||
            FALLBACK_CATEGORIES.find((f) => f.slug === c.slug)?.img ||
            '',
        }))
      : FALLBACK_CATEGORIES.map((c) => ({
          id: c.slug,
          name: c.name,
          slug: c.slug,
          img: c.img,
        }));

  return (
    <section className="w-full mx-auto px-1 py-8">
      <div className="flex items-center gap-4 mb-5">
        <div className="flex-1 h-px bg-slate-300" />
        <h2 className="text-lg sm:text-xl font-heading font-bold uppercase tracking-wide text-ink">
          Product Categories
        </h2>
        <div className="flex-1 h-px bg-slate-300" />
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
        {items.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.slug}`}
            className="group bg-white border border-slate-300 hover:border-primary rounded-[2px] overflow-hidden flex flex-col transition-all hover:shadow-sm"
          >
            <div className="w-full aspect-square overflow-hidden bg-white p-2 flex items-center justify-center">
              {cat.img ? (
                <img
                  src={cat.img}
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
    </section>
  );
}
