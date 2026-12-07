import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { salon } from '@/constant/salon'
import { formatAppointmentDate, formatAppointmentTime } from '@/lib/appointments/schedule'
import { findAppointment, isBookingConfigured } from '@/lib/appointments/store'
import styles from '../booking.module.css'

export const metadata: Metadata = {
  title: 'Your appointment',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}
export const dynamic = 'force-dynamic'

export default async function AppointmentPage({ params }: { params: Promise<{ token: string }> }) {
  if (!isBookingConfigured()) notFound()
  const { token } = await params
  const appointment = findAppointment(token)
  if (!appointment) notFound()

  return (
    <div className={`shell ${styles.page}`}>
      <section className="page-heading">
        <h1>Your appointment is confirmed</h1>
        <p>Save this private link so you can view your appointment later.</p>
      </section>
      <section className={styles.panel} aria-labelledby="appointment-details">
        <h2 id="appointment-details">{appointment.serviceName}</h2>
        <dl className={styles.details}>
          <div>
            <dt>Date</dt>
            <dd>{formatAppointmentDate(appointment.day)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{formatAppointmentTime(appointment.startMinute)}–{formatAppointmentTime(appointment.endMinute)} Eastern</dd>
          </div>
          <div>
            <dt>Booked for</dt>
            <dd>{appointment.customerName}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{salon.address}, {salon.cityLine}</dd>
          </div>
        </dl>
        <p className={styles.help}>For booking changes, call <a className="text-link" href={salon.phoneHref}>{salon.phone}</a>.</p>
      </section>
      <p className={styles.help}><Link href="/services" className="text-link">Browse salon services</Link></p>
    </div>
  )
}
