import { salon } from '@/constant/salon'
import OpenStatus from './OpenStatus'
import { BoldRightOf } from './FindUs'

type Props = { id?: string; placement: string; heading?: string }

export default function GiftCard({ id, placement, heading = 'Gift cards' }: Props) {
  const titleId = id ? id + '-title' : undefined
  return (
    <section id={id} className="menu-section no-photo gift-card" aria-labelledby={titleId} data-placement={placement}>
      <div className="menu-copy">
        <h2 id={titleId}>{heading}</h2>
        <p>Gift cards are paper gift certificates, in any amount, good for any service. Buy one in the salon.</p>
        {salon.giftCards.noExpiry ? <p>Gift cards do not expire.</p> : null}
        <OpenStatus />
        <p className="next-to"><BoldRightOf text={salon.findUs.nextTo} /></p>
        <div className="actions">
          <a className="button button-primary" href={salon.directions}>Get directions</a>
          <p className="gift-questions">Questions? <a className="text-link" href={salon.phoneHref}>Call {salon.phone}</a></p>
        </div>
      </div>
    </section>
  )
}
