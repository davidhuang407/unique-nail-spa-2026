import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import { salon } from '@/constant/salon'
import OpenStatus from '../componets/OpenStatus'
import HolidayClosures from '../componets/HolidayClosures'
import WhenYouCall from '../componets/WhenYouCall'
import FindUs, { BoldRightOf } from '../componets/FindUs'
import CallDirections from '../componets/CallDirections'

const pageTitle = 'Hours & Directions | Nail Salon in Brightwaters, NY'
const pageDescription = 'Find us at 7 N Windsor Ave, Brightwaters, just right of Brightwaters Village Deli. Open daily, walk-ins welcome. Call (631) 968-1888.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/contact' },
  ...pageShare('/contact', pageTitle, pageDescription),
}

const mapEmbed = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3023.902026290301!2d-73.26948302334205!3d40.72017323711425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89e8329ad265ee79%3A0x1d6554c343da5c87!2sUnique%20Nail%20%26%20Spa!5e0!3m2!1sen!2sus!4v1703387944479!5m2!1sen!2sus'

export default function Contact() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">{salon.town}</p>
        <h1>Come see us.</h1>
        <p>Call us or stop by. We’re happy to answer questions about a service.</p>
        <OpenStatus />
        <CallDirections placement="contact_top" />
        <p className="next-to"><BoldRightOf text={salon.findUs.nextTo} /></p>
      </section>
      <section className="contact-grid" aria-label="Salon information">
        <div className="contact-card">
          <div id="find-us">
            <h2>Find us</h2>
            <address>{salon.address}<br />{salon.cityLine}</address>
            <FindUs showLead />
          </div>
          <div>
            <h2>Get in touch</h2>
            <WhenYouCall />
            <p><a className="contact-email" href={'mailto:' + salon.email}>{salon.email}</a></p>
          </div>
          <div>
            <h2>Hours</h2>
            <dl className="hours-list">
              {salon.hours.map(({ days, times }) => <div key={days}><dt>{days}</dt><dd>{times}</dd></div>)}
            </dl>
            <HolidayClosures />
          </div>
        </div>
        <iframe title="Map showing Unique Nail Spa in Brightwaters" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </section>
    </div>
  )
}
