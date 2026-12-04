import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  size?: 'sm' | 'md';
  interactive?: boolean;
  onSelect?: (value: number) => void;
}

export function RatingStars({
  rating,
  size = 'sm',
  interactive = false,
  onSelect,
}: RatingStarsProps) {
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type={interactive ? 'button' : 'button'}
            disabled={!interactive}
            onClick={() => interactive && onSelect?.(star)}
            className={interactive ? 'cursor-pointer' : 'cursor-default'}
            aria-label={`${star} star`}
          >
            <Star
              className={`${iconClass} ${
                filled ? 'fill-accent text-accent' : 'text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
