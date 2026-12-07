export const salonBusinessHours = {
  weekday: { open: 570, close: 1140 },
  sunday: { open: 540, close: 1080 },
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
  email: 'uniquenailspabw@gmail.com',
  address: '7 N Windsor Ave',
  cityLine: 'Brightwaters, NY 11718',
  directions: 'https://www.google.com/maps/search/?api=1&query=Unique+Nail+Spa+7+N+Windsor+Ave+Brightwaters+NY',
  instagram: 'https://www.instagram.com/uniquenail_brightwater/',
  facebook: 'https://www.facebook.com/UniqueNail7N/',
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
  { href: '/book', label: 'Book online' },
]
