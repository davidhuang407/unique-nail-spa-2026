import { salon } from '@/constant/salon'
import BookBlock from './BookBlock'

type Props = { id?: string; placement: string; heading?: string }

export default function GiftCard({ id, placement, heading = 'Gift cards' }: Props) {
  const titleId = id ? id + '-title' : undefined
  return (
    <section id={id} className="menu-section no-photo" aria-labelledby={titleId}>
      <div className="menu-copy">
        <h2 id={titleId}>{heading}</h2>
        <p>Gift cards are available. Call {salon.phone} or ask in the salon.</p>
        <BookBlock variant="compact" placement={placement} />
      </div>
    </section>
  )
}
