import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import GiftCard from '@/app/componets/GiftCard'

const pageTitle = 'Gift Cards at Unique Nail Spa in Brightwaters, NY'
const pageDescription = 'Gift cards are available at Unique Nail Spa, 7 N Windsor Ave, Brightwaters, NY. Call (631) 968-1888 or ask in the salon.'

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
        <p className="eyebrow">Gift cards</p>
        <h1>Gift cards</h1>
        <p>Gift cards are available.</p>
      </section>
      <div className="service-menu gift-page">
        <GiftCard placement="gift_cards_page" heading="Call or ask in the salon" />
      </div>
    </div>
  )
}
