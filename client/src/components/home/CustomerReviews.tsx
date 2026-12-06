// import { RatingStars } from '../common/RatingStars.tsx';

// const TESTIMONIALS = [
//   {
//     name: 'Refat Hossen',
//     role: 'Web Developer',
//     rating: 5,
//     avatar:
//       'https://lookbd.borbila.net/wp-content/uploads/2026/05/portrait-cheerful-smiling-young-man-folded-arms-joyful-handsome-men-crossed-hands-studio-shot-isolated-gray-195089624.webp',
//     quote:
//       'Great shopping experience! The products are stylish, comfortable, and exactly as shown. Delivery was fast and the quality was really good.',
//   },
//   {
//     name: 'Samia Akter',
//     role: 'Entrepreneur',
//     rating: 5,
//     avatar:
//       'https://lookbd.borbila.net/wp-content/uploads/2026/05/photo-1530785602389-07594beb8b73-scaled.avif',
//     quote:
//       'I loved the collection. The website is easy to use, and I found the perfect fashion items at a fair price. Highly recommended!',
//   },
//   {
//     name: 'Rofik Islam',
//     role: 'Entrepreneur',
//     rating: 5,
//     avatar:
//       'https://lookbd.borbila.net/wp-content/uploads/2026/05/close-up-portrait-of-smiling-handsome-young-caucasian-man-face-looking-at-camera-on-isolated-light-gray-studio-background-photo.jpg',
//     quote:
//       'Very professional service. My order arrived on time, and the product quality was excellent. I will definitely shop again.',
//   },
//   {
//     name: 'Ruma Akter',
//     role: 'Entrepreneur',
//     rating: 5,
//     avatar: '',
//     quote:
//       'One of the best online fashion stores I have used. Trendy products, fast delivery, and great customer care. Totally satisfied!',
//   },
// ];

// export function CustomerReviews() {
//   return (
//     <section className="max-w-7xl mx-auto sm:px-1 py-10">
//       <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink text-center mb-6 capitalize">
//         Customer Reviews
//       </h2>
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
//         {TESTIMONIALS.map((t) => (
//           <div
//             key={t.name}
//             className="bg-white border border-slate-200 rounded-[2px] p-5 shadow-sm flex flex-col justify-between"
//           >
//             <div>
//               <RatingStars rating={t.rating} size="sm" />
//               <p className="text-sm text-ink-muted mt-3 mb-4 leading-relaxed">
//                 &ldquo;{t.quote}&rdquo;
//               </p>
//             </div>
//             <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
//               {t.avatar ? (
//                 <img
//                   src={t.avatar}
//                   alt={t.name}
//                   className="w-10 h-10 rounded-full object-cover border border-slate-200"
//                 />
//               ) : (
//                 <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
//                   {t.name.slice(0, 2).toUpperCase()}
//                 </div>
//               )}
//               <div>
//                 <div className="text-sm font-bold text-ink">{t.name}</div>
//                 <div className="text-xs text-ink-muted">{t.role}</div>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </section>
//   );
// }


import { useEffect, useState } from 'react';

interface ReviewItem {
  _id?: string;
  id?: string;
  name?: string;
  userName?: string;
  customerName?: string;
  user?: {
    name?: string;
    avatar?: string;
    image?: string;
    photo?: string;
    role?: string;
  };
  userId?: {
    name?: string;
    avatar?: string;
    image?: string;
    photo?: string;
    role?: string;
  };
  role?: string;
  avatar?: string;
  userAvatar?: string;
  image?: string;
  quote?: string;
  comment?: string;
  review?: string;
  reviewText?: string;
  text?: string;
  message?: string;
  description?: string;
}

export function CustomerReviews() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  // স্ক্রিন সাইজ চেক: মোবাইলে ১টি কার্ড, md ও lg-তে ২টি কার্ড দেখাবে
  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Database এর reviews collection থেকে রিয়েল ডেটা লোড
  useEffect(() => {
    let cancelled = false;

    async function fetchReviews() {
      setIsLoading(true);
      try {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
        const res = await fetch(`${baseUrl}/api/v1/reviews`);
        if (!res.ok) throw new Error(`Failed to fetch reviews: ${res.status}`);

        const data = await res.json();
        const list: ReviewItem[] = Array.isArray(data)
          ? data
          : data.reviews || data.data || [];

        if (!cancelled) {
          setReviews(list);
        }
      } catch (err) {
        console.error('Error loading reviews:', err);
        if (!cancelled) {
          setReviews([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void fetchReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleCount = isDesktop ? 2 : 1;
  const totalPages = Math.max(1, Math.ceil(reviews.length / visibleCount));

  useEffect(() => {
    if (activeIndex >= totalPages) {
      setActiveIndex(0);
    }
  }, [totalPages, activeIndex]);

  // অটো স্লাইড (প্রতি ৪ সেকেন্ড পরপর)
  useEffect(() => {
    if (reviews.length <= visibleCount) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalPages);
    }, 4000);
    return () => clearInterval(timer);
  }, [reviews.length, visibleCount, totalPages]);

  const startIndex = activeIndex * visibleCount;
  const visibleReviews = reviews.slice(startIndex, startIndex + visibleCount);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-4 py-10">
      <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink text-center mb-6 capitalize">
        Customer Reviews
      </h2>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: visibleCount }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-md h-48 animate-pulse"
            />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-center text-sm text-ink-muted py-6">
          No customer reviews available yet.
        </p>
      ) : (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleReviews.map((item, idx) => {
              const name =
                item.name ||
                item.userName ||
                item.customerName ||
                item.user?.name ||
                item.userId?.name ||
                'Customer';
              const role =
                item.role ||
                item.user?.role ||
                item.userId?.role ||
                'Verified Buyer';
              const avatar =
                item.avatar ||
                item.userAvatar ||
                item.image ||
                item.user?.avatar ||
                item.user?.image ||
                item.user?.photo ||
                item.userId?.avatar ||
                item.userId?.image ||
                item.userId?.photo ||
                '';
              const quote =
                item.quote ||
                item.comment ||
                item.review ||
                item.reviewText ||
                item.text ||
                item.message ||
                item.description ||
                '';

              return (
                <div
                  key={item._id || item.id || `${name}-${idx}`}
                  className="bg-white border border-slate-200 rounded-md px-6 py-7 flex flex-col justify-between min-h-[200px] transition-all duration-300"
                >
                  {/* Review Text */}
                  <p className="text-[14.5px] sm:text-[15px] text-gray-800 leading-relaxed mb-6">
                    {quote}&rdquo;
                  </p>

                  {/* Bottom Row: Avatar (if exists), Name, Role & Large Light-Orange Quote Mark */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      {avatar && (
                        <img
                          src={avatar}
                          alt={name}
                          className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                      )}
                      <div>
                        <div className="text-[15px] font-bold text-gray-900">
                          {name}
                        </div>
                        <div className="text-xs font-medium text-[#F2540A] mt-0.5">
                          {role}
                        </div>
                      </div>
                    </div>

                    {/* Large Soft-Orange Double Quote Icon */}
                    <svg
                      className="w-10 h-10 text-[#FDBA9A] shrink-0"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Dots */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Review page ${idx + 1}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                    activeIndex === idx
                      ? 'bg-[#F2540A]'
                      : 'bg-[#F2540A]/25 hover:bg-[#F2540A]/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}