'use client'

import { useEffect, useState } from 'react'
import { getSalonStatus, type SalonStatus } from '@/lib/hours'

export default function OpenStatus() {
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
    <div className="status-slot">
      {status ? (
        <p className="status-chip">
          <span className={status.open ? 'status-dot is-open' : 'status-dot'} aria-hidden="true" />
          {status.text}
        </p>
      ) : null}
    </div>
  )
}
