import { createHash, randomUUID } from 'node:crypto'
import { closeSync, mkdirSync, openSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { salon } from '@/constant/salon'
import { candidateTimes, serviceFor } from './schedule'

export type Appointment = {
  id: string
  serviceName: string
  day: string
  startMinute: number
  endMinute: number
  customerName: string
  customerPhone: string
  createdAt: string
}

export type BookingInput = {
  serviceId: string
  day: string
  startMinute: number
  customerName: string
  customerPhone: string
  token: string
}

export const isBookingToken = (value: string) =>
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value)

export const digestToken = (value: string) => createHash('sha256').update(value).digest('hex')

export function isBookingConfigured() {
  return !process.env.VERCEL && (process.env.NODE_ENV === 'development' || Boolean(process.env.APPOINTMENTS_DB_PATH))
}

const appointmentFields = `
  id, service_name AS serviceName, local_day AS day, start_minute AS startMinute,
  end_minute AS endMinute, customer_name AS customerName, customer_phone AS customerPhone,
  created_at AS createdAt
`

const schema = `
  CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY NOT NULL,
    service_id TEXT NOT NULL,
    service_name TEXT NOT NULL,
    local_day TEXT NOT NULL CHECK (local_day GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    time_zone TEXT NOT NULL,
    start_minute INTEGER NOT NULL CHECK (start_minute >= 0),
    end_minute INTEGER NOT NULL CHECK (end_minute > start_minute AND end_minute <= 1440),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    private_token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  ) STRICT;

  CREATE INDEX IF NOT EXISTS appointments_schedule ON appointments(local_day, start_minute);

  CREATE TABLE IF NOT EXISTS appointment_events (
    id INTEGER PRIMARY KEY,
    appointment_id TEXT NOT NULL REFERENCES appointments(id),
    event_type TEXT NOT NULL,
    actor TEXT NOT NULL,
    occurred_at TEXT NOT NULL,
    details_json TEXT NOT NULL CHECK (json_valid(details_json))
  ) STRICT;

  CREATE INDEX IF NOT EXISTS appointment_events_history ON appointment_events(appointment_id, id);

  CREATE TABLE IF NOT EXISTS owner_sessions (
    token_hash TEXT PRIMARY KEY NOT NULL,
    expires_at INTEGER NOT NULL
  ) STRICT;

  CREATE TABLE IF NOT EXISTS owner_sign_in_attempts (
    id INTEGER PRIMARY KEY,
    attempted_at INTEGER NOT NULL
  ) STRICT;

  CREATE TRIGGER IF NOT EXISTS prevent_overlapping_appointments
  BEFORE INSERT ON appointments
  WHEN EXISTS (
    SELECT 1 FROM appointments
    WHERE local_day = NEW.local_day
      AND start_minute < NEW.end_minute
      AND end_minute > NEW.start_minute
  )
  BEGIN
    SELECT RAISE(ABORT, 'appointment_overlap');
  END;

  CREATE TRIGGER IF NOT EXISTS record_appointment_creation
  AFTER INSERT ON appointments
  BEGIN
    INSERT INTO appointment_events (appointment_id, event_type, actor, occurred_at, details_json)
    VALUES (NEW.id, 'created', 'customer', NEW.created_at, json_object(
      'serviceId', NEW.service_id, 'serviceName', NEW.service_name, 'day', NEW.local_day,
      'timeZone', NEW.time_zone,
      'startMinute', NEW.start_minute, 'endMinute', NEW.end_minute
    ));
  END;
`

let database: DatabaseSync | undefined

export function appointmentsDb() {
  if (!isBookingConfigured()) throw new Error('Appointment storage is unavailable.')
  if (database) return database

  const path = resolve(process.env.APPOINTMENTS_DB_PATH || '.data/appointments.sqlite')
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
  closeSync(openSync(path, 'a', 0o600))
  const db = new DatabaseSync(path)
  try {
    db.exec('PRAGMA busy_timeout = 5000')
    db.exec('PRAGMA foreign_keys = ON')
    // Version 1 is initialized atomically in case two processes start against an empty DB.
    db.exec('BEGIN IMMEDIATE')
    const version = db.prepare('PRAGMA user_version').get()?.user_version
    if (version === 0) db.exec(schema + 'PRAGMA user_version = 1;')
    else if (version !== 1) throw new Error('Unsupported appointment schema version.')
    db.exec('COMMIT')
    database = db
    return db
  } catch (error) {
    db.close()
    throw error
  }
}

export function availableTimes(day: string, serviceId: string) {
  const service = serviceFor(serviceId)
  if (!service) return []
  const times = candidateTimes(day, service)
  if (!times.length) return []

  const ranges = appointmentsDb().prepare(
    'SELECT start_minute, end_minute FROM appointments WHERE local_day = ?',
  ).all(day) as { start_minute: number; end_minute: number }[]

  return times.filter((start) => !ranges.some((range) =>
    range.start_minute < start + service.duration && range.end_minute > start,
  ))
}

export function createAppointment(input: BookingInput): 'saved' | 'unavailable' | 'token-conflict' {
  const service = serviceFor(input.serviceId)
  if (!service) return 'unavailable'

  const db = appointmentsDb()
  const hash = digestToken(input.token)
  // Acquire the write lock before checking retries or availability.
  db.exec('BEGIN IMMEDIATE')
  try {
    const existing = db.prepare(
      `SELECT ${appointmentFields}, service_id AS serviceId FROM appointments WHERE private_token_hash = ?`,
    ).get(hash)

    if (existing) {
      db.exec('COMMIT')
      return existing.serviceId === input.serviceId && existing.day === input.day
        && existing.startMinute === input.startMinute && existing.customerName === input.customerName
        && existing.customerPhone === input.customerPhone ? 'saved' : 'token-conflict'
    }

    const now = new Date()
    if (!candidateTimes(input.day, service, now).includes(input.startMinute)) {
      db.exec('ROLLBACK')
      return 'unavailable'
    }

    db.prepare(`
      INSERT INTO appointments
      (id, service_id, service_name, local_day, time_zone, start_minute, end_minute, customer_name, customer_phone,
       private_token_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      randomUUID(), service.id, service.name, input.day, salon.timeZone, input.startMinute,
      input.startMinute + service.duration,
      input.customerName, input.customerPhone, hash, now.toISOString(),
    )
    db.exec('COMMIT')
    return 'saved'
  } catch (error) {
    db.exec('ROLLBACK')
    if (error instanceof Error && error.message === 'appointment_overlap') return 'unavailable'
    throw error
  }
}

export function findAppointment(token: string) {
  if (!isBookingToken(token) || !isBookingConfigured()) return undefined
  return appointmentsDb().prepare(
    `SELECT ${appointmentFields} FROM appointments WHERE private_token_hash = ?`,
  ).get(digestToken(token)) as Appointment | undefined
}

export function listAppointments() {
  return appointmentsDb().prepare(
    `SELECT ${appointmentFields} FROM appointments ORDER BY local_day DESC, start_minute ASC`,
  ).all() as Appointment[]
}
