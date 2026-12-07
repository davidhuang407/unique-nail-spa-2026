import type { Metadata } from 'next'
import { salon } from '@/constant/salon'
import { bookableServices, bookingDays } from '@/lib/appointments/schedule'
import { isBookingConfigured } from '@/lib/appointments/store'
import BookingForm from './BookingForm'
import styles from './booking.module.css'

export const metadata: Metadata = { title: 'Book an appointment' }
export const dynamic = 'force-dynamic'

export default function BookingPage() {
  const configured = isBookingConfigured()

  return (
    <div className={`shell ${styles.page}`}>
      <section className="page-heading">
        <h1>Book an appointment</h1>
        <p>{configured ? 'Choose a service and a time to visit us in Brightwaters.' : 'Call the salon to make an appointment.'}</p>
      </section>
      {configured ? (
        <>
          <BookingForm services={bookableServices} days={bookingDays()} />
          <p className={styles.help}>
            For other services or help booking, call <a className="text-link" href={salon.phoneHref}>{salon.phone}</a>.
          </p>
        </>
      ) : (
        <a className="button button-primary" href={salon.phoneHref}>{salon.phone}</a>
      )}
    </div>
  )
}
