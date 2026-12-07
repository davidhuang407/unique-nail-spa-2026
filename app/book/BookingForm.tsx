'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { formatAppointmentTime } from '@/lib/appointments/schedule'
import styles from './booking.module.css'

type BookingFormProps = {
  services: readonly { id: string; name: string; duration: number }[]
  days: readonly { value: string; label: string }[]
}

type Availability = { times: number[] } | { error: string }

export default function BookingForm({ services, days }: BookingFormProps) {
  const [serviceId, setServiceId] = useState('')
  const [day, setDay] = useState('')
  const [start, setStart] = useState('')
  const [loaded, setLoaded] = useState<{ key: string; result: Availability }>()
  const [revision, refresh] = useState(0)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const attempt = useRef<{ details: string; token: string }>(null)
  const availabilityKey = `${day}|${serviceId}|${revision}`
  const availability = loaded?.key === availabilityKey ? loaded.result : undefined

  useEffect(() => {
    if (!serviceId || !day) return

    const controller = new AbortController()
    const query = new URLSearchParams({ day, service: serviceId })

    async function loadTimes() {
      try {
        const response = await fetch(`/api/appointments/availability?${query}`, {
          cache: 'no-store',
          signal: controller.signal,
        })
        const result: Availability = await response.json()
        if (!controller.signal.aborted) setLoaded({ key: availabilityKey, result })
      } catch {
        if (!controller.signal.aborted) {
          setLoaded({ key: availabilityKey, result: { error: 'We couldn’t load the available times.' } })
        }
      }
    }

    void loadTimes()
    return () => controller.abort()
  }, [availabilityKey, day, serviceId])

  function clearTime() {
    setStart('')
    setLoaded(undefined)
    setError('')
  }

  async function book(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!start || submitting) return

    const form = new FormData(event.currentTarget)
    const booking = {
      serviceId,
      day,
      startMinute: Number(start),
      customerName: String(form.get('customerName') ?? '').trim(),
      customerPhone: String(form.get('customerPhone') ?? '').trim(),
    }
    const details = JSON.stringify(booking)
    setSubmitting(true)
    setError('')

    try {
      if (attempt.current?.details !== details) {
        attempt.current = { details, token: crypto.randomUUID() }
      }
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...booking, token: attempt.current.token }),
      })
      const result: { url: string } | { error: string } = await response.json()

      if (response.ok && 'url' in result) {
        window.location.assign(result.url)
        return
      }
      if (response.status === 409) {
        clearTime()
        refresh((previous) => previous + 1)
      }
      setError('error' in result ? result.error : 'We couldn’t confirm your booking. Please try again.')
    } catch {
      setError('We couldn’t confirm your booking. Please try again with the same details.')
    }

    setSubmitting(false)
  }

  const times = availability && 'times' in availability ? availability.times : []
  const availabilityError = availability && 'error' in availability ? availability.error : ''
  const selectingTime = Boolean(serviceId && day)
  const loading = selectingTime && !availability
  const status = loading ? 'Checking availability…' : availabilityError ||
    (selectingTime && !times.length ? 'No times are available. Try another date.' : '')

  return (
    <form className={styles.panel} method="post" onSubmit={book}>
      <fieldset className={styles.fields} disabled={submitting}>
        <div className={styles.columns}>
          <label className={styles.field}>
            Service
            <select value={serviceId} required onChange={(event) => {
              setServiceId(event.target.value)
              clearTime()
            }}>
              <option value="">Choose a service</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.name} · {service.duration} min</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            Date
            <select value={day} required onChange={(event) => {
              setDay(event.target.value)
              clearTime()
            }}>
              <option value="">Choose a date</option>
              {days.map((date) => <option key={date.value} value={date.value}>{date.label}</option>)}
            </select>
          </label>
        </div>

        <div>
          <label className={styles.field}>
            Time (Eastern)
            <select value={start} required disabled={!times.length} onChange={(event) => setStart(event.target.value)}>
              <option value="">Choose a time</option>
              {times.map((minute) => <option key={minute} value={minute}>{formatAppointmentTime(minute)}</option>)}
            </select>
          </label>
          <div className={styles.availability}>
            <p role="status">{status}</p>
            {availabilityError && (
              <button type="button" className={styles.textButton} onClick={() => {
                clearTime()
                refresh((previous) => previous + 1)
              }}>Check again</button>
            )}
          </div>
        </div>

        <div className={styles.columns}>
          <label className={styles.field}>
            Full name
            <input name="customerName" autoComplete="name" required minLength={2} maxLength={80} />
          </label>
          <label className={styles.field}>
            Phone number
            <input type="tel" name="customerPhone" autoComplete="tel" required maxLength={30} />
          </label>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={!start || submitting}>
          {submitting ? 'Booking…' : 'Confirm appointment'}
        </button>
      </fieldset>
    </form>
  )
}
