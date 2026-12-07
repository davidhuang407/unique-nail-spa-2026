import { createAppointment, isBookingConfigured, isBookingToken, type BookingInput } from '@/lib/appointments/store'
import { serviceFor } from '@/lib/appointments/schedule'

function bookingInput(value: unknown): BookingInput | undefined {
  if (!value || typeof value !== 'object') return
  const { serviceId, day, startMinute, customerName, customerPhone, token } = value as Record<string, unknown>
  if (typeof serviceId !== 'string' || !serviceFor(serviceId)
    || typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)
    || typeof startMinute !== 'number' || !Number.isInteger(startMinute)
    || typeof customerName !== 'string' || customerName.trim().length < 2 || customerName.trim().length > 80
    || typeof customerPhone !== 'string' || !/^\+?[\d ()-]{7,25}$/.test(customerPhone.trim())
    || !/^\d{7,15}$/.test(customerPhone.replace(/\D/g, ''))
    || typeof token !== 'string' || !isBookingToken(token)) return

  return { serviceId, day, startMinute, customerName: customerName.trim(), customerPhone: customerPhone.trim(), token }
}

export async function POST(request: Request) {
  if (!isBookingConfigured()) return Response.json({ error: 'Online booking is unavailable.' }, { status: 503 })
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    return Response.json({ error: 'Send a booking request as JSON.' }, { status: 415 })
  }
  const input = bookingInput(await request.json().catch(() => null))
  if (!input) {
    return Response.json({ error: 'Check your service, time, name and phone number.' }, { status: 400 })
  }

  const result = createAppointment(input)
  if (result === 'unavailable') {
    return Response.json({ error: 'That time is no longer available. Choose another time.' }, { status: 409 })
  }
  if (result === 'token-conflict') {
    return Response.json({ error: 'This form already saved a booking. Open a fresh booking form to book again.' }, { status: 409 })
  }
  return Response.json({ url: '/book/' + input.token })
}
