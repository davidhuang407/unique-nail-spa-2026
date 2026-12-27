export const salonBusinessHours = {
  weekday: { open: 570, close: 1140 },
  sunday: { open: 570, close: 1080 },
}

export type ClosureRule =
  | { kind: 'fixed'; month: number; day: number; name?: string }
  | { kind: 'nthWeekday'; month: number; weekday: number; nth: number; name?: string }
  | { kind: 'once'; date: string; name?: string }

// Days the salon is closed. Edit here only: the open chip, the "Holiday closures" lists and the
// JSON-LD all read this. month is 1-12, weekday is 0 (Sunday) to 6 (Saturday). Leave out `name`
// to show a plain "Closed". One-off dates go in as { kind: 'once', date: 'YYYY-MM-DD' }.
export const holidayClosures: ClosureRule[] = [
  { kind: 'fixed', month: 12, day: 25, name: 'Christmas' },
  { kind: 'fixed', month: 1, day: 1, name: "New Year's Day" },
  { kind: 'fixed', month: 7, day: 4, name: 'Independence Day' },
  { kind: 'nthWeekday', month: 11, weekday: 4, nth: 4, name: 'Thanksgiving' },
]

const businessTime = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'UTC',
})

function displayHours({ open, close }: { open: number; close: number }) {
  return `${businessTime.format(open * 60_000)}–${businessTime.format(close * 60_000)}`
}

export const salon = {
  name: 'Unique Nail Spa',
  town: 'Brightwaters, NY',
  timeZone: 'America/New_York',
  phone: '(631) 968-1888',
  phoneHref: 'tel:+16319681888',
  phoneE164: '+1-631-968-1888',
  email: 'uniquenailspabw@gmail.com',
  address: '7 N Windsor Ave',
  cityLine: 'Brightwaters, NY 11718',
  city: 'Brightwaters',
  region: 'NY',
  postalCode: '11718',
  geo: { latitude: 40.72017, longitude: -73.26948 },
  directions: 'https://www.google.com/maps/search/?api=1&query=Unique+Nail+Spa+7+N+Windsor+Ave+Brightwaters+NY',
  instagram: 'https://www.instagram.com/uniquenail_brightwater/',
  facebook: 'https://www.facebook.com/UniqueNail7N/',
  findUs: {
    photo: {
      src: '/store/storefront-own.jpg',
      width: 1230,
      height: 1040,
      alt: 'Unique Nail & Spa storefront: a cream building with a dark shingle roof and a white sign with red letters, a black glass door marked 7 between two wooden planters, and a white A-frame sign on the sidewalk.',
      credit: '',
    },
    nextTo: 'Right next to Brightwaters Village Deli on N Windsor Ave.',
    lead: 'Look for the cream building just right of Brightwaters Village Deli.',
    lines: [
      "We're at 7 N Windsor Ave. Look for the white sign with red letters: UNIQUE NAIL & SPA. The door is black glass with a 7 on it, between two wooden planters.",
    ],
    parking: 'Street parking on N Windsor Ave.',
  },
  // Google rating as of the owner's listing (conversion-audit 2026-12). Delete to hide it on the site.
  rating: { value: 4.2, count: 81 },
  hours: [
    { days: 'Monday–Saturday', times: displayHours(salonBusinessHours.weekday) },
    { days: 'Sunday', times: displayHours(salonBusinessHours.sunday) },
  ],
}

export const navigation = [
  { href: '/services', label: 'Services' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Visit us' },
]
