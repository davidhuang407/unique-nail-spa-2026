'use client'

import { useEffect, useState } from 'react'
import { formatClosureDate, upcomingClosures, type Closure } from '@/lib/closures'

export default function HolidayClosures() {
  const [closures, setClosures] = useState<Closure[]>([])

  useEffect(() => {
    const update = () => {
      try {
        setClosures(upcomingClosures(new Date()))
      } catch {
        setClosures([])
      }
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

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
