import { salon, salonBusinessHours } from '@/constant/salon'
import { manicureService, pedicureService1, pedicureService2 } from '@/constant/constant'

function serviceName(menu: { service: string }[], name: string) {
  return menu.find((item) => item.service === name)?.service ?? name
}

export const bookableServices = [
  { id: 'manicure', name: serviceName(manicureService, 'Manicure'), duration: 30 },
  { id: 'color-gel', name: serviceName(manicureService, 'Color Gel'), duration: 45 },
  { id: 'regular-pedicure', name: serviceName([...pedicureService1, ...pedicureService2], 'Regular Pedicure'), duration: 45 },
] as const

export type BookableService = typeof bookableServices[number]

const dateInSalon = new Intl.DateTimeFormat('en-CA', { timeZone: salon.timeZone, dateStyle: 'short' })
const clockInSalon = new Intl.DateTimeFormat('en-GB', {
  timeZone: salon.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const readableDate = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
})
const readableTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC', hour: 'numeric', minute: '2-digit',
})

export function formatAppointmentDate(day: string) {
  return readableDate.format(new Date(day + 'T00:00:00Z'))
}

export function formatAppointmentTime(minute: number) {
  return readableTime.format(minute * 60_000)
}

export function bookingDays(now = new Date()) {
  const today = new Date(dateInSalon.format(now) + 'T00:00:00Z')
  return Array.from({ length: 30 }, (_, offset) => {
    const day = new Date(today.getTime() + offset * 86_400_000)
    return { value: day.toISOString().slice(0, 10), label: readableDate.format(day) }
  })
}

export function serviceFor(id: string) {
  return bookableServices.find((service) => service.id === id)
}

export function candidateTimes(day: string, service: BookableService, now = new Date()) {
  const days = bookingDays(now)
  if (!days.some(({ value }) => value === day)) return []

  const sunday = new Date(day + 'T00:00:00Z').getUTCDay() === 0
  const { open, close } = sunday ? salonBusinessHours.sunday : salonBusinessHours.weekday
  const [hour, minute] = clockInSalon.format(now).split(':').map(Number)
  const currentMinute = day === days[0].value ? hour * 60 + minute : -1
  const times = []
  for (let start = open; start + service.duration <= close; start += 15) {
    if (start > currentMinute) times.push(start)
  }
  return times
}
