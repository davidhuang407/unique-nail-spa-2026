import { salon, salonBusinessHours } from '@/constant/salon'
import { addDays, closureOn, todayIso } from '@/lib/closures'

export type SalonStatus = { open: boolean; text: string }

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function hoursFor(day: number) {
  return day === 0 ? salonBusinessHours.sunday : salonBusinessHours.weekday
}

function clock(minutes: number) {
  const h24 = Math.floor(minutes / 60)
  const m = minutes % 60
  const h = h24 % 12 || 12
  return `${h}${m ? ':' + String(m).padStart(2, '0') : ''} ${h24 < 12 ? 'AM' : 'PM'}`
}

function easternParts(now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: salon.timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false,
  }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  const minutes = (Number(get('hour')) % 24) * 60 + Number(get('minute'))
  return { day, minutes }
}

export function getSalonStatus(now: Date): SalonStatus | null {
  const { day, minutes } = easternParts(now)
  if (day < 0 || Number.isNaN(minutes)) return null
  const todayDate = todayIso(now)
  const closedToday = closureOn(todayDate)
  if (closedToday) {
    return { open: false, text: closedToday.name ? `Closed today for ${closedToday.name}` : 'Closed today' }
  }
  const closedTomorrow = closureOn(addDays(todayDate, 1))
  const tomorrowNote = closedTomorrow
    ? closedTomorrow.name ? `closed tomorrow for ${closedTomorrow.name}` : 'closed tomorrow'
    : null
  const today = hoursFor(day)
  if (minutes >= today.open && minutes < today.close) {
    return { open: true, text: `Open now, closes ${clock(today.close)}` }
  }
  if (minutes < today.open) return { open: false, text: `Closed, opens ${clock(today.open)}` }
  if (closedTomorrow) return { open: false, text: tomorrowNote![0].toUpperCase() + tomorrowNote!.slice(1) }
  const next = (day + 1) % 7
  return { open: false, text: `Closed, opens ${dayNames[next]} ${clock(hoursFor(next).open)}` }
}
