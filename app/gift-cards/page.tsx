import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import { salon } from '@/constant/salon'
import GiftCard from '@/app/componets/GiftCard'

const pageTitle = 'Gift Cards at Unique Nail Spa in Brightwaters, NY'
const pageDescription = 'Gift cards at Unique Nail Spa, 7 N Windsor Ave, Brightwaters, NY: paper gift certificates in any amount, good for any service. Buy one in the salon.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/gift-cards' },
  ...pageShare('/gift-cards', pageTitle, pageDescription),
}

export default function GiftCards() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">Unique Nail Spa</p>
        <h1>Gift cards</h1>
        <p>Paper gift certificates, in any amount, good for any service.</p>
      </section>
      <div className="service-menu gift-page">
        <GiftCard placement="gift_cards_page" heading="Buy one in the salon" />
        <section className="gift-how" aria-labelledby="gift-how-title">
          <h2 id="gift-how-title">How it works</h2>
          <ul>
            <li>Buy a gift card in the salon.</li>
            <li>Choose any amount.</li>
            <li>Use it for any service.</li>
            {salon.giftCards.noExpiry ? <li>It does not expire.</li> : null}
          </ul>
        </section>
      </div>
    </div>
  )
}
