import type { Metadata, Viewport } from 'next'
import SiteMetrics from './componets/SiteMetrics'
import Header from './componets/header'
import Footer from './componets/Footer'
import CallBar from './componets/CallBar'
import CallPopup from './componets/CallPopup'
import { salon } from '@/constant/salon'
import { GoogleTagManager } from '@next/third-parties/google'
import TrackClicks from './componets/TrackClicks'
import { gtmId } from '@/lib/analytics'
import { nailSalonJsonLd, siteUrl } from '@/lib/seo'
import './globals.css'

const title = 'Nail Salon in Brightwaters, NY | Unique Nail Spa'
const description = 'Unique Nail Spa is a nail salon at 7 N Windsor Ave in Brightwaters, NY. Manicures, spa pedicures, gel, dip powder and nail art. Walk-ins welcome.'
const shareImage = { url: '/og.jpg', width: 1200, height: 630, alt: 'Hands showing a glossy manicure with colorful nail art at Unique Nail Spa' }

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: '%s | Unique Nail Spa' },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: salon.name, locale: 'en_US', title, description, url: '/', images: [shareImage] },
  twitter: { card: 'summary_large_image', title, description, images: [shareImage.url] },
}

export const viewport: Viewport = { viewportFit: 'cover', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <GoogleTagManager gtmId={gtmId} />
      <body>
        <noscript>
          <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} title="Google Tag Manager" />
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(nailSalonJsonLd) }} />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Header />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
        <CallBar />
        <CallPopup />
        <SiteMetrics />
        <TrackClicks />
      </body>
    </html>
  )
}
