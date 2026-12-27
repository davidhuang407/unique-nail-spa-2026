import { salon, salonBusinessHours } from '@/constant/salon'
import { upcomingClosures } from '@/lib/closures'

export const siteUrl = 'https://www.unique-nail-spas.com'

const hhmm = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

const hoursSpec = (dayOfWeek: string[], { open, close }: { open: number; close: number }) => ({
  '@type': 'OpeningHoursSpecification',
  dayOfWeek,
  opens: hhmm(open),
  closes: hhmm(close),
})

export const nailSalonJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NailSalon',
  '@id': `${siteUrl}/#salon`,
  name: salon.name,
  url: siteUrl,
  image: `${siteUrl}/og.jpg`,
  telephone: salon.phoneE164,
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: salon.address,
    addressLocality: salon.city,
    addressRegion: salon.region,
    postalCode: salon.postalCode,
    addressCountry: 'US',
  },
  geo: { '@type': 'GeoCoordinates', latitude: salon.geo.latitude, longitude: salon.geo.longitude },
  openingHoursSpecification: [
    hoursSpec(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], salonBusinessHours.weekday),
    hoursSpec(['Sunday'], salonBusinessHours.sunday),
  ],
  // Built at build time for the next 12 months; a redeploy at least once a year refreshes it.
  specialOpeningHoursSpecification: upcomingClosures(new Date()).map(({ date, name }) => ({
    '@type': 'OpeningHoursSpecification',
    ...(name ? { name: `Closed for ${name}` } : {}),
    opens: '00:00',
    closes: '00:00',
    validFrom: date,
    validThrough: date,
  })),
  sameAs: [salon.instagram, salon.facebook],
}

const shareImage = { url: '/og.jpg', width: 1200, height: 630, alt: 'Hands showing a glossy manicure with colorful nail art at Unique Nail Spa' }

/** Per-page Open Graph and Twitter values. A page's own openGraph replaces the layout's whole object, so the shared fields are repeated here. */
export function pageShare(path: string, title: string, description: string) {
  const full = `${title} | ${salon.name}`
  return {
    openGraph: { type: 'website' as const, siteName: salon.name, locale: 'en_US', title: full, description, url: path, images: [shareImage] },
    twitter: { card: 'summary_large_image' as const, title: full, description, images: [shareImage.url] },
  }
}
