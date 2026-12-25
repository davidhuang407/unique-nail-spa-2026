'use client'

import { useRef, useState } from 'react'
import { track } from '@/lib/analytics'
import type { Review } from '@/type'

export default function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const [index, setIndex] = useState(0)
  const touchX = useRef<number | null>(null)
  const count = reviews.length
  const { name, text, rating, source, date } = reviews[index]

  const go = (step: number) => {
    track('review_nav', { direction: step < 0 ? 'prev' : 'next' })
    setIndex((i) => (i + step + count) % count)
  }

  return (
    <div
      className="review-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Customer reviews"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') go(-1)
        if (event.key === 'ArrowRight') go(1)
      }}
      onTouchStart={(event) => { touchX.current = event.touches[0].clientX }}
      onTouchEnd={(event) => {
        if (touchX.current === null) return
        const dx = event.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
      }}
    >
      <button type="button" className="review-arrow" aria-label="Previous review" onClick={() => go(-1)}>←</button>
      <figure key={index} className="review-slide" aria-live="polite">
        {rating ? <p className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</p> : null}
        <blockquote>{text}</blockquote>
        <figcaption>{[name, source, date].filter(Boolean).join(' · ')}</figcaption>
      </figure>
      <button type="button" className="review-arrow" aria-label="Next review" onClick={() => go(1)}>→</button>
      <p className="review-count" aria-hidden="true">{index + 1} of {count}</p>
    </div>
  )
}
