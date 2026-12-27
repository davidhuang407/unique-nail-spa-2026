import type { Metadata } from 'next'
import { pageShare } from '@/lib/seo'
import Image from 'next/image'
import Link from 'next/link'
import { interior } from '@/constant/constant'
import CallDirections from '../componets/CallDirections'

const pageTitle = 'About Our Nail Salon in Brightwaters, NY'
const pageDescription = 'Meet Unique Nail Spa, your neighborhood nail salon in Brightwaters, NY, offering careful manicures, spa pedicures and nail art.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/about' },
  ...pageShare('/about', pageTitle, pageDescription),
}

export default function About() {
  return (
    <div className="shell">
      <section className="page-heading">
        <p className="eyebrow">About us</p>
        <h1>Good work takes care.</h1>
        <p>Meet your neighborhood nail salon in Brightwaters, New York.</p>
      </section>
      <section className="editorial-split">
        <div className="editorial-photo">
          <Image src="/about1.jpeg" alt="Hands beside manicure tools and shades of nail polish" fill sizes="(max-width: 820px) 100vw, 56vw" />
        </div>
        <div className="editorial-copy">
          <h2>From shape to finish.</h2>
          <p>We take time with the little things, from getting the shape right to painting the final detail. Come in for your usual color or show us a look you’ve been saving.</p>
          <Link href="/services" className="text-link">Explore our services</Link>
        </div>
      </section>
      <section className="section about-end" aria-labelledby="studio-heading">
        <div className="section-heading">
          <h2 id="studio-heading">Inside the salon.</h2>
          <Link href="/contact" className="text-link">Plan your visit</Link>
        </div>
        <div className="interior-grid">
          {interior.map((image, index) => (
            <div className="interior-photo" key={image}>
              <Image src={image} alt={index === 0 ? 'Manicure stations inside Unique Nail Spa' : 'Waiting area inside Unique Nail Spa'} fill sizes="(max-width: 600px) 100vw, 50vw" />
            </div>
          ))}
        </div>
        <CallDirections placement="about_cta" />
      </section>
    </div>
  )
}
