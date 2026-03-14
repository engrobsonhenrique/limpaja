'use client'

import { Star } from 'lucide-react'

interface StarRatingProps {
  rating: number
  maxStars?: number
  size?: number
  showValue?: boolean
}

export default function StarRating({
  rating,
  maxStars = 5,
  size = 16,
  showValue = false,
}: StarRatingProps) {
  const fullStars = Math.floor(rating)
  const hasHalf = rating - fullStars >= 0.25 && rating - fullStars < 0.75
  const adjustedFull = rating - fullStars >= 0.75 ? fullStars + 1 : fullStars
  const emptyStars = maxStars - adjustedFull - (hasHalf ? 1 : 0)

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {/* Full stars */}
        {Array.from({ length: adjustedFull }).map((_, i) => (
          <Star
            key={`full-${i}`}
            size={size}
            className="fill-yellow-400 text-yellow-400"
          />
        ))}

        {/* Half star */}
        {hasHalf && (
          <div className="relative" style={{ width: size, height: size }}>
            <Star
              className="absolute fill-slate-200 text-slate-200"
              size={size}
            />
            <div
              className="absolute overflow-hidden"
              style={{ width: size / 2 }}
            >
              <Star
                size={size}
                className="fill-yellow-400 text-yellow-400"
              />
            </div>
          </div>
        )}

        {/* Empty stars */}
        {Array.from({ length: Math.max(0, emptyStars) }).map((_, i) => (
          <Star
            key={`empty-${i}`}
            size={size}
            className="fill-slate-200 text-slate-200"
          />
        ))}
      </div>

      {showValue && (
        <span className="ml-0.5 text-sm font-semibold text-slate-700">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
