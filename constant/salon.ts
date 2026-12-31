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
      src: '/store/storefront-own-2.jpg',
      width: 1230,
      height: 1040,
      alt: 'Cream storefront with a dark shingle roof, a white sign with red letters reading Unique Nail & Spa, a black glass door with the number 7, and a wooden planter on each side.',
      credit: '',
    },
    nextTo: 'Right of Brightwaters Village Deli on N Windsor Ave.',
    lead: "Facing the shops, we're the cream building right of Brightwaters Village Deli.",
    lines: [
      "Standing on N Windsor Ave, facing the shops, look for Brightwaters Village Deli. We're right of the deli.",
      'Look for the white sign with red letters, UNIQUE NAIL & SPA, and a black glass door marked 7 between two wooden planters. Address: 7 N Windsor Ave.',
    ],
    cueSub: 'Facing the shops. White sign, red letters. Black door marked 7.',
    parking: 'Street parking on N Windsor Ave.',
  },
  // Google rating as of the owner's listing (conversion-audit 2026-12). Delete to hide it on the site.
  rating: { value: 4.2, count: 81 },
  // Gift cards: set noExpiry to true ONLY after the owner confirms the salon will honor every certificate, however old.
  giftCards: { noExpiry: false },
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
