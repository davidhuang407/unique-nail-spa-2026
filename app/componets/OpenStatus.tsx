'use client'

import { useEffect, useState } from 'react'
import { salon } from '@/constant/salon'
import { getSalonStatus, type SalonStatus } from '@/lib/hours'

export default function OpenStatus({ note = false }: { note?: boolean }) {
  const [status, setStatus] = useState<SalonStatus | null>(null)

  useEffect(() => {
    const update = () => {
      try {
        setStatus(getSalonStatus(new Date()))
      } catch {
        setStatus(null)
      }
    }
    update()
    const timer = setInterval(update, 30_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return (
    <div className="status-slot" data-state={status ? (status.open ? 'open' : 'closed') : undefined}>
      {status ? (
        <p className="status-chip">
          <span className={status.open ? 'status-dot is-open' : 'status-dot'} aria-hidden="true" />
          {status.text}
        </p>
      ) : null}
      {note && status && !status.open ? (
        <p className="status-note">
          <span className="note-short">Call or walk in during open hours.</span>
          <span className="note-long">Call or walk in during open hours: {salon.hours.map((h) => `${h.days.replace('Monday–Saturday', 'Mon–Sat').replace('Sunday', 'Sun')} ${h.times}`).join(' · ')}</span>
        </p>
      ) : null}
    </div>
  )
}
