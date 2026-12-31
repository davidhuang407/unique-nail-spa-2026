import Image from 'next/image'
import Link from 'next/link'
import ReviewCarousel from './componets/ReviewCarousel'
import OpenStatus from './componets/OpenStatus'
import RatingLine from './componets/RatingLine'
import HolidayClosures from './componets/HolidayClosures'
import WhenYouCall from './componets/WhenYouCall'
import { BoldRightOf, FindUsCue, FindUsPhoto, FindUsText } from './componets/FindUs'
import Prices from './componets/Prices'
import HeroSlides from './componets/HeroSlides'
import { manicureService, mostPopular, pedicureService1 } from '@/constant/constant'
import { reviews } from '@/constant/reviews'
import { salon } from '@/constant/salon'

// Hero price line reads the "from" prices straight from the services data.
const priceOf = (list: { service: string; price: string }[], name: string) => list.find((s) => s.service.trim() === name)?.price
const manicureFrom = priceOf(manicureService, 'Manicure')
const pedicureFrom = priceOf(pedicureService1, 'Regular Pedicure')
const heroPriceLine = manicureFrom && pedicureFrom ? 'Manicures from $' + manicureFrom + ' · Pedicures from $' + pedicureFrom : null

const treatments = [
  { name: 'Manicures', description: 'From a clean classic finish to glossy gel and dip powder.', image: '/manicure2.png', alt: 'Manicure tools beside hands with pink polish', href: '/services#manicures' },
  { name: 'Spa pedicures', description: 'Take a moment for yourself with a classic or specialty spa pedicure.', image: '/pedicure.jpeg', alt: 'Pedicure essentials beside freshly polished toes', href: '/services#pedicures' },
  { name: 'Custom nail art', description: 'Bring your inspiration for French tips, chrome, or hand-painted details.', image: '/galleryPics/nail24.jpg', alt: 'Hand-painted nail art in cream, blush, and gold', href: '/gallery' },
]

const featuredLooks = [
  { image: '/galleryPics/nail13.jpg', alt: 'Sheer pink almond nails with fine white accents' },
  { image: '/galleryPics/nail17.jpg', alt: 'Glossy red nails with contrasting white nail art' },
  { image: '/galleryPics/nail7.jpg', alt: 'Pastel blue and pink nails with delicate patterns' },
  { image: '/galleryPics/nail18.jpg', alt: 'Shimmery lavender almond nails' },
]

export default function Home() {
  return (
    <>
      <section className="shell hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Nail studio in {salon.town}</p>
          <h1 id="hero-title">Good nails.<br /><em>Better mood.</em></h1>
          <p className="hero-description">Walk-ins welcome. Manicures, spa pedicures, and nail art made for whatever mood you’re in.</p>
          <RatingLine />
          {heroPriceLine ? <p className="hero-price">{heroPriceLine}</p> : null}
          <OpenStatus />
          <div className="actions">
            <a href={salon.phoneHref} className="button button-primary">Call {salon.phone}</a>
            <a href={salon.directions} className="button button-outline">Directions</a>
          </div>
          <p className="next-to"><a href="#find-us"><BoldRightOf text={salon.findUs.nextTo} /></a></p>
          <p className="hero-more"><Link href="/services" className="text-link">Explore services &amp; prices</Link></p>
        </div>
        <div className="hero-photo">
          <HeroSlides />
        </div>
      </section>

      <FindUsCue />

      {mostPopular.length >= 2 ? (
        <section className="section shell" aria-labelledby="popular-title">
          <div className="popular-menu is-home">
            <h2 id="popular-title">Most requested</h2>
            <Prices services={mostPopular} />
            <Link className="text-link popular-link" href="/services">See full menu &amp; prices</Link>
          </div>
          <p className="gift-line"><Link className="text-link" href="/services#gift-cards">Gift cards: buy in the salon</Link></p>
        </section>
      ) : null}

      <section className="section shell review-band" aria-labelledby="review-title">
        <h2 className="eyebrow" id="review-title">Kind words from our clients</h2>
        <ReviewCarousel reviews={reviews} />
        <RatingLine />
        <div className="actions review-cta" data-placement="review_band">
          <a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a>
        </div>
      </section>

      <section className="section shell" aria-labelledby="services-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Services</p>
            <h2 id="services-title">Find your next look.</h2>
          </div>
          <Link className="text-link" href="/services">View menu &amp; prices</Link>
        </div>
        <div className="treatment-grid">
          {treatments.map(({ name, description, image, alt, href }) => (
            <Link href={href} key={name} className="treatment-card">
              <div className="treatment-image">
                <Image src={image} alt={alt} fill sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />
              </div>
              <div className="treatment-copy">
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="gallery-band" aria-labelledby="work-title">
        <div className="section shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">From the studio</p>
              <h2 id="work-title">The nail edit.</h2>
            </div>
            <Link className="text-link" href="/gallery">See the full gallery</Link>
          </div>
          <div className="look-grid">
            {featuredLooks.map(({ image, alt }) => (
              <Link href="/gallery" className="look-image" key={image}>
                <Image src={image} alt={alt} fill sizes="(max-width: 600px) 50vw, 25vw" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="visit-band" id="find-us">
        <div className="shell visit-inner">
          <div className="visit-head">
            <p className="eyebrow">{salon.town}</p>
            <h2>See you at the salon.</h2>
            <p>{salon.address}, {salon.cityLine}</p>
          </div>
          <div className="visit-photo"><FindUsPhoto /></div>
          <div className="visit-body">
            <FindUsText />
            <WhenYouCall />
            <h3 className="eyebrow hours-label">Hours</h3>
            <dl className="hours-list">
              {salon.hours.map(({ days, times }) => <div key={days}><dt>{days}</dt><dd>{times}</dd></div>)}
            </dl>
            <HolidayClosures withinDays={30} />
          </div>
          <div className="actions visit-actions">
            <a className="button button-primary" href={salon.phoneHref}>Call {salon.phone}</a>
            <a className="button button-outline" href={salon.directions}>Get directions</a>
            <Link className="text-link" href="/contact">Hours &amp; contact</Link>
          </div>
        </div>
      </section>
    </>
  )
}
