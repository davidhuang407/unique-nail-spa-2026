import { availableTimes, isBookingConfigured } from '@/lib/appointments/store'
import { serviceFor } from '@/lib/appointments/schedule'

export function GET(request: Request) {
  if (!isBookingConfigured()) return Response.json({ error: 'Online booking is unavailable.' }, { status: 503 })
  const params = new URL(request.url).searchParams
  const day = params.get('day') ?? ''
  const service = params.get('service') ?? ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !serviceFor(service)) {
    return Response.json({ error: 'Choose a service and a day.' }, { status: 400 })
  }
  return Response.json({ times: availableTimes(day, service) })
}
