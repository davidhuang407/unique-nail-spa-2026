import type { Metadata } from 'next'
import { formatAppointmentDate, formatAppointmentTime } from '@/lib/appointments/schedule'
import { isBookingConfigured, listAppointments } from '@/lib/appointments/store'
import { isOwnerConfigured, isOwnerSignedIn } from '@/lib/appointments/owner'
import styles from '../book/booking.module.css'
import { signOut } from './actions'
import OwnerSignIn from './OwnerSignIn'

export const metadata: Metadata = {
  title: 'Owner appointments',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}
export const dynamic = 'force-dynamic'

export default async function OwnerPage() {
  const configured = isBookingConfigured() && isOwnerConfigured()
  const signedIn = configured && await isOwnerSignedIn()
  const appointments = signedIn ? listAppointments() : []

  return (
    <div className={`shell ${styles.page}`}>
      <section className="page-heading">
        <h1>{signedIn ? 'Appointments' : 'Owner sign-in'}</h1>
        {!signedIn && !configured && <p>Owner access is currently unavailable.</p>}
      </section>
      {configured && !signedIn && <OwnerSignIn />}
      {signedIn && (
        <>
          <div className={styles.ownerToolbar}>
            <p>All appointments · Eastern time</p>
            <form action={signOut}><button className="button button-outline" type="submit">Sign out</button></form>
          </div>
          {appointments.length ? (
            <ul className={styles.appointments} aria-label="Appointments">
              {appointments.map((appointment) => (
                <li className={styles.appointment} key={appointment.id}>
                  <div>
                    <h2>{appointment.serviceName}</h2>
                    <p>{formatAppointmentDate(appointment.day)}</p>
                    <p>{formatAppointmentTime(appointment.startMinute)}–{formatAppointmentTime(appointment.endMinute)}</p>
                  </div>
                  <div>
                    <p>{appointment.customerName}</p>
                    <p>{appointment.customerPhone}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className={styles.panel}>No appointments yet.</p>}
        </>
      )}
    </div>
  )
}
