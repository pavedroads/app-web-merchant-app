// The café's clock. Everything between programs is in UTC, and a person in London reads London time.
const ZONE = 'Europe/London'
/** payouts makes its file at half past two, from Monday to Friday. */
const PAID_OUT_AT = '02:30'

/** The next day on which money leaves for the bank. */
export function nextPayout(now: Temporal.Instant): Temporal.PlainDate {
  const here = now.toZonedDateTimeISO(ZONE)
  const isOver = Temporal.PlainTime.compare(here.toPlainTime(), PAID_OUT_AT) >= 0
  let day = here.toPlainDate().add({ days: isOver ? 1 : 0 })
  while (day.dayOfWeek > 5) day = day.add({ days: 1 })
  return day
}

/** Monday 28 December */
export const dayInWords = (day: Temporal.PlainDate | string): string =>
  Temporal.PlainDate.from(day).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

/** The day of a moment, in London: 2026-12-25 */
export const dayOf = (at: string): string => Temporal.Instant.from(at).toZonedDateTimeISO(ZONE).toPlainDate().toString()

/** 14:02 */
export const timeOf = (at: string): string => Temporal.Instant.from(at).toLocaleString('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit' })

/** 25 Dec */
export const shortDay = (day: string): string => Temporal.PlainDate.from(day).toLocaleString('en-GB', { day: 'numeric', month: 'short' })
