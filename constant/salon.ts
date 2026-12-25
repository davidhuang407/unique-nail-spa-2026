export const salonBusinessHours = {
  weekday: { open: 570, close: 1140 },
  sunday: { open: 570, close: 1080 },
}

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
      src: '/store/storefront.jpg',
      width: 1600,
      height: 673,
      alt: "Cream one-story storefront with a dark gray roof and a white and red Unique Nail & Spa sign, just right of Brightwaters Village Deli's navy and white awning.",
      credit: 'Image: Google',
    },
    lines: [
      "We're at 7 N Windsor Ave, the cream building just right of Brightwaters Village Deli. Look for the white sign with red letters: UNIQUE NAIL & SPA.",
    ],
    parking: 'Street parking on N Windsor Ave.',
  },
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
