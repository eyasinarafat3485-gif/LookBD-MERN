import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const MAIN_SLIDES = [
  {
    image: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/2-3-scaled.jpg',
    alt: 'Sale Up To 50% Off',
    to: '/shop',
    cropEdges: true,
    hideCenterPill: false,
  },
  {
    image: 'https://lookbd.borbila.net/wp-content/uploads/2026/05/1-7-scaled.jpg',
    alt: 'New Collection Fashion For Every You',
    to: '/offer',
    cropEdges: false,
    hideCenterPill: true,
  },
];

// Clone boundary slides for seamless infinite looping in both directions
const LOOP_SLIDES = [
  MAIN_SLIDES[MAIN_SLIDES.length - 1],
  ...MAIN_SLIDES,
  MAIN_SLIDES[0],
];

export function HeroSlider() {
  // Index 1 corresponds to MAIN_SLIDES[0]
  const [trackIndex, setTrackIndex] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const activeDot =
    (trackIndex - 1 + MAIN_SLIDES.length) % MAIN_SLIDES.length;

  const goNext = () => {
    if (isTransitioning) return;
    setAnimate(true);
    setIsTransitioning(true);
    setTrackIndex((prev) => prev + 1);
  };

  const goPrev = () => {
    if (isTransitioning) return;
    setAnimate(true);
    setIsTransitioning(true);
    setTrackIndex((prev) => prev - 1);
  };

  const goToSlide = (realIdx: number) => {
    if (isTransitioning) return;
    setAnimate(true);
    setIsTransitioning(true);
    setTrackIndex(realIdx + 1);
  };

  const handleTransitionEnd = () => {
    setIsTransitioning(false);
    if (trackIndex === 0) {
      setAnimate(false);
      setTrackIndex(MAIN_SLIDES.length);
    } else if (trackIndex === LOOP_SLIDES.length - 1) {
      setAnimate(false);
      setTrackIndex(1);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      goNext();
    }, 5500);
    return () => clearInterval(timer);
  }, [isTransitioning]);

  return (
    // <section className=" w-full mx-auto px-1 pt-2">
    <section className="max-w-7xl mx-auto sm:px-1 pt-3">
      <div className="grid grid-cols-1 lg:grid-cols-[2.9fr_1fr] gap-2.5">
        {/* Left Main Carousel */}
        <div className="relative overflow-hidden rounded-[6px] bg-neutral-100">
          <div
            onTransitionEnd={handleTransitionEnd}
            className={`flex ${animate ? 'transition-transform duration-500 ease-out' : ''
              }`}
            style={{ transform: `translateX(-${trackIndex * 100}%)` }}
          >
            {LOOP_SLIDES.map((slide, idx) => (
              <Link
                key={idx}
                to={slide.to}
                className="relative w-full shrink-0 h-[220px] sm:h-[340px] lg:h-[480px] overflow-hidden block"
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className={`w-full h-full object-cover ${slide.cropEdges ? 'scale-[1.11]' : ''
                    }`}
                />
                {slide.hideCenterPill && (
                  <span className="absolute top-[55.5%] left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-primary font-bold text-[11px] sm:text-sm px-5 py-1.5 rounded-full shadow-sm">
                    EXPLORE THE COLLECTION
                  </span>
                )}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={goPrev}
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-white bg-black/25 hover:bg-black/55 text-white items-center justify-center"
            aria-label="Previous slide"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-white bg-black/25 hover:bg-black/55 text-white items-center justify-center"
            aria-label="Next slide"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {MAIN_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goToSlide(idx)}
                className={`h-2 rounded-full transition-all ${idx === activeDot ? 'w-6 bg-primary' : 'w-2 bg-white/80'
                  }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Right 2 Stacked Promo Banners */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          <Link
            to="/shop"
            className="block overflow-hidden rounded-[6px] bg-neutral-100"
          >
            <img
              src="https://lookbd.borbila.net/wp-content/uploads/2026/05/2-2-scaled.jpg"
              alt="Jacket Collection"
              // className="w-full h-[140px] sm:h-[180px] lg:h-[205px] object-cover hover:scale-[1.02] transition-transform"
              className="w-full h-[160px] sm:h-[200px] lg:h-[235px] object-cover hover:scale-[1.02] transition-transform"
            />
          </Link>
          <Link
            to="/offer"
            className="block overflow-hidden rounded-[6px] bg-neutral-100"
          >
            <img
              src="https://lookbd.borbila.net/wp-content/uploads/2026/05/1-2-scaled.jpg"
              alt="New Arrival"
              // className="w-full h-[140px] sm:h-[180px] lg:h-[205px] object-cover hover:scale-[1.02] transition-transform"
              className="w-full h-[160px] sm:h-[200px] lg:h-[235px] object-cover hover:scale-[1.02] transition-transform"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
