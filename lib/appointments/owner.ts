import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { appointmentsDb, digestToken, isBookingConfigured } from './store'

const cookieName = 'salon_owner_session'
const sessionSeconds = 8 * 60 * 60
const attemptWindowMs = 5 * 60_000
const allowedAttempts = 10

export function isOwnerConfigured() {
  return isBookingConfigured() && (process.env.APPOINTMENTS_OWNER_PASSWORD?.length ?? 0) >= 16
}

function sessionHash(token: string) {
  return createHmac('sha256', process.env.APPOINTMENTS_OWNER_PASSWORD!).update(token).digest('hex')
}

export async function isOwnerSignedIn() {
  if (!isOwnerConfigured()) return false
  const token = (await cookies()).get(cookieName)?.value ?? ''
  if (!/^[a-f0-9]{64}$/.test(token)) return false

  return Boolean(appointmentsDb().prepare(
    'SELECT 1 FROM owner_sessions WHERE token_hash = ? AND expires_at > ?',
  ).get(sessionHash(token), Date.now()))
}

export async function startOwnerSession(password: string) {
  if (!isOwnerConfigured()) return 'Owner sign-in is unavailable.'
  const cookieStore = await cookies()
  const db = appointmentsDb()
  const now = Date.now()
  const token = randomBytes(32).toString('hex')

  db.exec('BEGIN IMMEDIATE')
  try {
    const windowStart = now - attemptWindowMs
    db.prepare('DELETE FROM owner_sign_in_attempts WHERE attempted_at <= ?').run(windowStart)
    const attempts = Number(db.prepare('SELECT count(*) AS attempts FROM owner_sign_in_attempts').get()?.attempts)
    if (attempts >= allowedAttempts) {
      db.exec('COMMIT')
      return 'Too many sign-in attempts. Try again in a few minutes.'
    }

    const matches = timingSafeEqual(
      Buffer.from(digestToken(password), 'hex'),
      Buffer.from(digestToken(process.env.APPOINTMENTS_OWNER_PASSWORD!), 'hex'),
    )
    if (!matches) {
      db.prepare('INSERT INTO owner_sign_in_attempts (attempted_at) VALUES (?)').run(now)
      db.exec('COMMIT')
      return 'That password was incorrect.'
    }

    db.exec('DELETE FROM owner_sign_in_attempts')
    db.prepare('DELETE FROM owner_sessions WHERE expires_at <= ?').run(now)
    const previous = cookieStore.get(cookieName)?.value
    if (previous && /^[a-f0-9]{64}$/.test(previous)) {
      db.prepare('DELETE FROM owner_sessions WHERE token_hash = ?').run(sessionHash(previous))
    }
    db.prepare('INSERT INTO owner_sessions (token_hash, expires_at) VALUES (?, ?)').run(
      sessionHash(token), now + sessionSeconds * 1000,
    )
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }

  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/owner',
    maxAge: sessionSeconds,
  })
}

export async function endOwnerSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get(cookieName)?.value ?? ''
  if (isOwnerConfigured() && /^[a-f0-9]{64}$/.test(token)) {
    appointmentsDb().prepare('DELETE FROM owner_sessions WHERE token_hash = ?').run(sessionHash(token))
  }
  cookieStore.set(cookieName, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/owner',
    maxAge: 0,
  })
}
