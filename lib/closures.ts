import { holidayClosures, salon, type ClosureRule } from '@/constant/salon'

export type Closure = { date: string; name?: string }

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`

function resolve(rule: ClosureRule, year: number): string | null {
  if (rule.kind === 'fixed') return iso(year, rule.month, rule.day)
  if (rule.kind === 'once') return rule.date.startsWith(`${year}-`) ? rule.date : null
  const firstWeekday = new Date(Date.UTC(year, rule.month - 1, 1)).getUTCDay()
  const day = 1 + ((rule.weekday - firstWeekday + 7) % 7) + (rule.nth - 1) * 7
  return iso(year, rule.month, day)
}

/** Today's calendar date at the salon (America/New_York), whatever the visitor's timezone. */
export function easternDate(now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: salon.timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { year: get('year'), month: get('month'), day: get('day') }
}

export const addDays = (date: string, n: number) => {
  const [y, m, d] = date.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + n))
  return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())
}

/** Closures dated from `from` (inclusive, YYYY-MM-DD) for the next 12 months, soonest first. */
export function closuresFrom(from: string): Closure[] {
  const year = Number(from.slice(0, 4))
  const until = addDays(`${year + 1}${from.slice(4)}`, 0)
  const out: Closure[] = []
  for (const y of [year, year + 1]) {
    for (const rule of holidayClosures) {
      const date = resolve(rule, y)
      if (date && date >= from && date < until) out.push({ date, name: rule.name })
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

export function todayIso(now: Date) {
  const { year, month, day } = easternDate(now)
  return iso(year, month, day)
}

export function upcomingClosures(now: Date) {
  return closuresFrom(todayIso(now))
}

export function closureOn(date: string): Closure | null {
  const first = closuresFrom(date)[0]
  return first?.date === date ? first : null
}

export function formatClosureDate(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', weekday: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d)))
}
