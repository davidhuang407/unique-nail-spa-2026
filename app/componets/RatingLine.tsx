import { salon } from '@/constant/salon'

export default function RatingLine() {
  const rating = salon.rating
  if (!rating) return null
  return <p className="book-rating rating-line"><strong>{rating.count} Google reviews</strong><span> · {rating.value} on Google</span></p>
}
