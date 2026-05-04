import {
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  format,
  isAfter,
  parseISO,
} from 'date-fns'
import type { BillingInterval, Subscription } from '../types'

const ISO_DAY = 'yyyy-MM-dd'

/** Strip a Date down to an ISO day string (YYYY-MM-DD). */
export function toISODay(date: Date): string {
  return format(date, ISO_DAY)
}

/** Advance a date by exactly one billing interval. */
function addInterval(date: Date, interval: BillingInterval): Date {
  switch (interval) {
    case 'weekly':
      return addWeeks(date, 1)
    case 'monthly':
      return addMonths(date, 1)
    case 'quarterly':
      return addMonths(date, 3)
    case 'yearly':
      return addYears(date, 1)
  }
}

/**
 * Whole calendar days from `from` until `dateISO`. Negative if the date is in
 * the past. Uses calendar days so a charge "tomorrow" is always 1, regardless
 * of the time of day.
 */
export function daysUntil(dateISO: string, from: Date = new Date()): number {
  return differenceInCalendarDays(parseISO(dateISO), from)
}

/**
 * Whether the subscription is currently running: it has started and its
 * contract (if any) has not ended yet.
 */
export function isActive(sub: Subscription, on: Date = new Date()): boolean {
  const today = toISODay(on)
  if (sub.startDate > today) return false
  if (sub.endDate && sub.endDate < today) return false
  return true
}

/**
 * The next time this subscription is charged on or after `from`, starting from
 * its startDate and stepping forward by its interval.
 */
export function nextDueDate(
  sub: Subscription,
  from: Date = new Date(),
): string {
  let due = parseISO(sub.startDate)
  while (isAfter(from, due)) {
    due = addInterval(due, sub.interval)
  }
  return toISODay(due)
}

/**
 * The last day on which the subscription can still be cancelled in time,
 * i.e. contract end minus the notice period. Null for open-ended contracts.
 */
export function cancellationDeadline(sub: Subscription): string | null {
  if (!sub.endDate) return null
  const end = parseISO(sub.endDate)
  const deadline = new Date(end)
  deadline.setDate(deadline.getDate() - sub.cancellationPeriodDays)
  return toISODay(deadline)
}
