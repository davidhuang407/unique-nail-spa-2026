import Link from 'next/link'
import { navigation, salon } from '@/constant/salon'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Link href="/" className="wordmark">
            <span className="brand-mark" aria-hidden="true">U</span>
            <span>{salon.name}</span>
          </Link>
          <address>
            <a href={salon.directions}>{salon.address}<br />{salon.cityLine}</a>
          </address>
        </div>
        <div>
          <h2>Explore</h2>
          <nav className="footer-links" aria-label="Footer navigation">
            {navigation.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
            <Link href="/services#gift-cards" data-placement="footer_gift_card">Gift cards</Link>
          </nav>
        </div>
        <div>
          <h2>Get in touch</h2>
          <div className="footer-links">
            <a href={salon.phoneHref}>{salon.phone}</a>
            <a href={salon.instagram}>Instagram</a>
            <a href={salon.facebook}>Facebook</a>
          </div>
        </div>
        <div>
          <h2>Salon hours</h2>
          <div className="footer-links">
            {salon.hours.map(({ days, times }) => <p key={days}>{days}<br />{times}</p>)}
          </div>
        </div>
      </div>
      <div className="shell footer-bottom">© {new Date().getFullYear()} {salon.name} · <Link href="/privacy">Privacy</Link></div>
    </footer>
  )
}
