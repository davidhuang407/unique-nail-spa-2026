import type { Metadata } from 'next'
import Image from 'next/image'
import { manicureService, mostPopular, nails, pedicureService1, pedicureService2, waxing1, waxing2 } from '@/constant/constant'
import { salon } from '@/constant/salon'
import type { Service } from '@/type'

export const metadata: Metadata = {
  title: 'Nail Salon Services & Prices in Brightwaters, NY',
  description: 'Manicure, spa pedicure, gel, dip powder and acrylic nail prices at Unique Nail Spa, a nail salon at 7 N Windsor Ave in Brightwaters, NY. Walk-ins welcome.',
  alternates: { canonical: '/services' },
}

const categories = [
  { id: 'manicures', title: 'Manicures', image: '/manicure.jpeg', alt: 'A manicure treatment at a nail table', services: manicureService },
  { id: 'pedicures', title: 'Spa pedicures', image: '/pedicure.jpeg', alt: 'Freshly polished toes with pedicure tools', services: [...pedicureService1, ...pedicureService2] },
  { id: 'add-ons', title: 'Nail add-ons', image: '/galleryPics/nail13.jpg', alt: 'Sheer pink nail art with white accents', services: nails },
  { id: 'waxing', title: 'Waxing', image: '/waxing.jpeg', alt: 'A technician applying wax during a leg treatment', services: [...waxing1, ...waxing2] },
]

function Prices({ services }: { services: Service[] }) {
  const unique = new Map(services.map(({ service, price }) => [service.trim(), price]))
  return (
    <dl className="price-list">
      {Array.from(unique, ([service, price]) => (
        <div className="price-row" key={service}>
          <dt>{service}</dt>
          <dd>{String(price).split('-').map((amount) => '$' + amount).join('–')}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function Services() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">Services &amp; pricing</p>
        <h1>Make it your own.</h1>
        <p>Find your finish, choose a spa treatment, or add a detail that makes the look yours.</p>
        <div className="actions"><a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a></div>
        <nav className="category-nav" aria-label="Browse service categories">
          {categories.map(({ id, title }) => <a href={'#' + id} key={id}>{title}</a>)}
        </nav>
      </section>
      <section className="popular-menu" aria-labelledby="popular-title">
        <h2 id="popular-title">Most requested</h2>
        <Prices services={mostPopular} />
      </section>
      <div className="service-menu">
        {categories.map(({ id, title, image, alt, services }) => (
          <section id={id} key={id} className="menu-section">
            <div className="menu-photo">
              <Image src={image} alt={alt} fill sizes="(max-width: 820px) 100vw, 36vw" />
            </div>
            <div className="menu-copy">
              <h2>{title}</h2>
              <Prices services={services} />
            </div>
          </section>
        ))}
      </div>
      <div className="center-action">
        <a href={salon.phoneHref} className="button button-primary">Call {salon.phone}</a>
      </div>
    </div>
  )
}
