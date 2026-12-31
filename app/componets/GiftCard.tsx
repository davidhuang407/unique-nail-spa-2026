import { salon } from '@/constant/salon'
import OpenStatus from './OpenStatus'
import { BoldRightOf } from './FindUs'

type Props = { id?: string; placement: string; heading?: string; variant?: 'card' | 'home' }

export default function GiftCard({ id, placement, heading = 'Gift cards', variant = 'card' }: Props) {
  const titleId = id ? id + '-title' : undefined
  if (variant === 'home') {
    return (
      <div className="shell">
        <section className="gift-card gift-home" aria-labelledby="home-gift-title" data-placement={placement}>
          <div>
            <p className="eyebrow">Gift cards</p>
            <h2 id="home-gift-title">Give a gift card.</h2>
            <ul>
              <li>Paper gift certificates</li>
              <li>Any amount</li>
              <li>Good for any service</li>
              <li>Buy one in the salon</li>
              {salon.giftCards.noExpiry ? <li>Does not expire</li> : null}
            </ul>
          </div>
          <div className="actions">
            <a className="button button-primary" href={salon.directions}>Get directions</a>
            <p className="gift-questions">Questions? <a className="text-link" href={salon.phoneHref}>Call {salon.phone}</a></p>
          </div>
        </section>
      </div>
    )
  }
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
