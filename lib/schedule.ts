import { isFrequency, type FrequencyId } from '@/lib/catalog'

const DUE: Record<FrequencyId, { hour: number; minute: number }> = {
  opening: { hour: 10, minute: 30 },
  daily: { hour: 17, minute: 0 },
  closing: { hour: 21, minute: 30 },
  weekly: { hour: 17, minute: 0 },
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAY_PLURAL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']

let cachedZone: string | null = null

export function shopTimeZone() {
  if (cachedZone) return cachedZone
  const zone = process.env.APP_TIMEZONE?.trim() || 'America/New_York'
  try {
    Intl.DateTimeFormat('en-US', { timeZone: zone }).format(0)
  } catch {
    throw new Error(`APP_TIMEZONE "${zone}" is not a valid time zone. Example: America/New_York`)
  }
  cachedZone = zone
  return zone
}

export function todayISO(now = new Date(), timeZone = shopTimeZone()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function isISODate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function parseISODate(value: string | undefined, fallback: string) {
  if (!value || !isISODate(value)) return fallback
  return value
}

export function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  const monthText = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dayText = String(date.getUTCDate()).padStart(2, '0')
  return `${date.getUTCFullYear()}-${monthText}-${dayText}`
}

export function weekdayIndex(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

export function weekdayName(index: number) {
  return WEEKDAYS[index] ?? 'Day'
}

export function weekdayPlural(index: number) {
  return WEEKDAY_PLURAL[index] ?? 'weekdays'
}

export function appliesOn(template: { frequency: string; weekday: number | null }, iso: string) {
  if (template.frequency === 'weekly') return template.weekday === weekdayIndex(iso)
  return template.frequency === 'daily' || template.frequency === 'opening' || template.frequency === 'closing'
}

function offsetMs(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date)
  const map: Record<string, string> = {}
  for (const part of parts) map[part.type] = part.value
  const asUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour) % 24,
    Number(map.minute),
    Number(map.second),
  )
  return asUtc - date.getTime()
}

export function zonedDateTime(isoDate: string, hour: number, minute: number, timeZone = shopTimeZone()) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0)
  const firstOffset = offsetMs(new Date(utcGuess), timeZone)
  let utc = utcGuess - firstOffset
  const secondOffset = offsetMs(new Date(utc), timeZone)
  if (secondOffset !== firstOffset) utc = utcGuess - secondOffset
  return new Date(utc)
}

export function dueInstant(isoDate: string, frequency: FrequencyId, timeZone = shopTimeZone()) {
  const due = DUE[frequency]
  return zonedDateTime(isoDate, due.hour, due.minute, timeZone)
}

export function formatClock(frequency: string) {
  if (!isFrequency(frequency)) return ''
  const { hour, minute } = DUE[frequency]
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  const minuteText = String(minute).padStart(2, '0')
  return `${hour12}:${minuteText} ${suffix}`
}

export function frequencyHint(frequency: string) {
  if (!isFrequency(frequency)) return ''
  const clock = formatClock(frequency)
  if (frequency === 'weekly') return `One weekday, due ${clock}`
  if (frequency === 'opening') return `Every day, due ${clock}`
  if (frequency === 'closing') return `Every day, due ${clock}`
  return `Every day, due ${clock}`
}

export function isOverdue(
  item: { status: string; serviceDate: string; frequency: string },
  now = new Date(),
  timeZone = shopTimeZone(),
) {
  if (item.status !== 'pending' && item.status !== 'rejected') return false
  if (!isFrequency(item.frequency)) return false
  return now.getTime() > dueInstant(item.serviceDate, item.frequency, timeZone).getTime()
}

export function formatDay(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

export function formatStamp(epochMs: number, timeZone = shopTimeZone()) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(epochMs))
}
