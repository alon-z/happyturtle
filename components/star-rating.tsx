'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  showLabel?: boolean;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

export function StarRating({
  rating,
  onRatingChange,
  readonly = false,
  size = 'md',
  label = 'Rating',
  showLabel = false,
}: StarRatingProps) {
  const isInteractive = !readonly && onRatingChange;

  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= rating;
        return (
          <button
            key={star}
            type="button"
            onClick={() => isInteractive && onRatingChange(star)}
            disabled={!isInteractive}
            className={cn(
              'transition-colors focus:outline-none',
              isInteractive && 'cursor-pointer hover:scale-110',
              !isInteractive && 'cursor-default'
            )}
            aria-label={`${star} star${star !== 1 ? 's' : ''}`}
            aria-pressed={isInteractive ? isFilled : undefined}
            tabIndex={isInteractive ? 0 : -1}
          >
            <Star
              className={cn(
                sizeClasses[size],
                'transition-colors',
                isFilled
                  ? 'fill-yellow-400 text-yellow-400'
                  : isInteractive
                    ? 'text-muted-foreground hover:text-yellow-200'
                    : 'text-gray-300'
              )}
            />
          </button>
        );
      })}
      {showLabel && (
        <span className="ml-2 text-sm text-muted-foreground">
          ({rating}/5)
        </span>
      )}
      {!showLabel && (
        <span className="sr-only">
          {rating} out of 5 stars
        </span>
      )}
    </div>
  );
}
