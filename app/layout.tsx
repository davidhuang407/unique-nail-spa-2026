import type { Metadata } from 'next'
import SiteMetrics from './componets/SiteMetrics'
import Header from './componets/header'
import Footer from './componets/Footer'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Unique Nail Spa | Brightwaters, NY', template: '%s | Unique Nail Spa' },
  description: 'Explore manicures, spa pedicures, gel, dip powder, and custom nail art at Unique Nail Spa in Brightwaters, New York.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Header />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
        <SiteMetrics />
      </body>
    </html>
  )
}
