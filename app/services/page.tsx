import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import Image from 'next/image'
import { manicureService, mostPopular, nails, pedicureService1, pedicureService2, waxing1, waxing2 } from '@/constant/constant'
import Prices from '@/app/componets/Prices'
import BookBlock from '@/app/componets/BookBlock'
import GiftCard from '@/app/componets/GiftCard'

const pageTitle = 'Nail Salon Services & Prices in Brightwaters, NY'
const pageDescription = 'Manicure, spa pedicure, gel, dip powder and acrylic nail prices at Unique Nail Spa, a nail salon at 7 N Windsor Ave in Brightwaters, NY. Walk-ins welcome.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/services' },
  ...pageShare('/services', pageTitle, pageDescription),
}

const categories = [
  { id: 'manicures', title: 'Manicures', image: '/galleryPics/nail1.jpg', alt: 'Manicured nails by Unique Nail Spa', services: manicureService },
  { id: 'pedicures', title: 'Spa pedicures', image: '/store/store1.jpeg', alt: 'Pedicure chairs inside Unique Nail Spa', services: [...pedicureService1, ...pedicureService2] },
  { id: 'add-ons', title: 'Nail add-ons', image: '/galleryPics/nail10.jpg', alt: 'Holiday nail art with Christmas trees, reindeer and green French tips', focus: '50% 56%', services: nails, note: 'Have a design in mind? Bring a photo or your inspiration. Nail art is priced by the design.' },
  { id: 'waxing', title: 'Waxing', image: null, alt: '', services: [...waxing1, ...waxing2] },
]

export default function Services() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">Services &amp; pricing</p>
        <h1>Make it your own.</h1>
        <p>Find your finish, choose a spa treatment, or add a detail that makes the look yours.</p>
        <BookBlock variant="full" placement="services_top" />
      </section>
      <section className="popular-menu" aria-labelledby="popular-title">
        <h2 id="popular-title">Most requested</h2>
        <Prices services={mostPopular} />
      </section>
      <div className="browse">
        <p className="browse-label">Browse by type</p>
        <nav className="category-nav" aria-label="Browse service categories">
          {categories.map(({ id, title }) => <a href={'#' + id} key={id}>{title}</a>)}
        </nav>
      </div>
      <div className="service-menu">
        {categories.map(({ id, title, image, alt, services, note, focus }) => (
          <section id={id} key={id} className={image ? 'menu-section' : 'menu-section no-photo'}>
            {image ? (
              <div className="menu-photo">
                <Image src={image} alt={alt} fill sizes="(max-width: 820px) 100vw, 36vw" style={focus ? { objectPosition: focus } : undefined} />
              </div>
            ) : null}
            <div className="menu-copy">
              <h2>{title}</h2>
              <Prices services={services} />
              {note ? <p className="menu-note">{note}</p> : null}
              <BookBlock variant="compact" placement={'services_' + id} />
            </div>
          </section>
        ))}
        <GiftCard id="gift-cards" placement="gift_cards" />
      </div>
      <BookBlock variant="full" placement="services_bottom" bottom />
    </div>
  )
}
