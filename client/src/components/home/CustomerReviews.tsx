import { RatingStars } from '../common/RatingStars.tsx';

const TESTIMONIALS = [
  {
    name: 'Refat Hossen',
    role: 'Web Developer',
    rating: 5,
    avatar:
      'https://lookbd.borbila.net/wp-content/uploads/2026/05/portrait-cheerful-smiling-young-man-folded-arms-joyful-handsome-men-crossed-hands-studio-shot-isolated-gray-195089624.webp',
    quote:
      'Great shopping experience! The products are stylish, comfortable, and exactly as shown. Delivery was fast and the quality was really good.',
  },
  {
    name: 'Samia Akter',
    role: 'Entrepreneur',
    rating: 5,
    avatar:
      'https://lookbd.borbila.net/wp-content/uploads/2026/05/photo-1530785602389-07594beb8b73-scaled.avif',
    quote:
      'I loved the collection. The website is easy to use, and I found the perfect fashion items at a fair price. Highly recommended!',
  },
  {
    name: 'Rofik Islam',
    role: 'Entrepreneur',
    rating: 5,
    avatar:
      'https://lookbd.borbila.net/wp-content/uploads/2026/05/close-up-portrait-of-smiling-handsome-young-caucasian-man-face-looking-at-camera-on-isolated-light-gray-studio-background-photo.jpg',
    quote:
      'Very professional service. My order arrived on time, and the product quality was excellent. I will definitely shop again.',
  },
  {
    name: 'Ruma Akter',
    role: 'Entrepreneur',
    rating: 5,
    avatar: '',
    quote:
      'One of the best online fashion stores I have used. Trendy products, fast delivery, and great customer care. Totally satisfied!',
  },
];

export function CustomerReviews() {
  return (
    <section className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-10">
      <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink text-center mb-6 capitalize">
        Customer Reviews
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {TESTIMONIALS.map((t) => (
          <div
            key={t.name}
            className="bg-white border border-slate-200 rounded-[2px] p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <RatingStars rating={t.rating} size="sm" />
              <p className="text-sm text-ink-muted mt-3 mb-4 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              {t.avatar ? (
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                  {t.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <div className="text-sm font-bold text-ink">{t.name}</div>
                <div className="text-xs text-ink-muted">{t.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
