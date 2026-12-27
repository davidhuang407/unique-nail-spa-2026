'use client'

import { useEffect, useState } from 'react'
import { addDays, formatClosureDate, todayIso, upcomingClosures, type Closure } from '@/lib/closures'

export default function HolidayClosures({ withinDays }: { withinDays?: number }) {
  const [closures, setClosures] = useState<Closure[]>([])

  useEffect(() => {
    const update = () => {
      try {
        const now = new Date()
        const all = upcomingClosures(now)
        if (withinDays === undefined) return setClosures(all)
        const last = addDays(todayIso(now), withinDays)
        setClosures(all.filter((c) => c.date <= last))
      } catch {
        setClosures([])
      }
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [withinDays])

  if (!closures.length) return null

  return (
    <div className="holiday-closures">
      <h3 className="eyebrow hours-label">Holiday closures</h3>
      <ul>
        {closures.map(({ date, name }) => (
          <li key={date}><span>{formatClosureDate(date)}</span><span>{name ?? 'Closed'}</span></li>
        ))}
      </ul>
    </div>
  )
}
