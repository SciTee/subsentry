import type { Subscription } from '../types'
import { cancellationDeadline, daysUntil } from './dates'

// How many days ahead we start warning about an event.
export const ALERT_WINDOW_DAYS = 30

export type AlertKind = 'expiry' | 'cancellation'
export type AlertSeverity = 'info' | 'warning' | 'critical'

export interface Alert {
  id: string
  subscriptionId: string
  subscriptionName: string
  kind: AlertKind
  /** The date the alert is about (contract end or cancellation deadline). */
  date: string
  daysUntil: number
  severity: AlertSeverity
}

function withinWindow(days: number): boolean {
  // 0 means the deadline is today — that's exactly when the warning matters.
  return days >= 0 && days <= ALERT_WINDOW_DAYS
}

function severityFor(days: number): AlertSeverity {
  if (days <= 3) return 'critical'
  if (days <= 7) return 'warning'
  return 'info'
}

/**
 * Build the list of upcoming alerts across all subscriptions: contracts about
 * to end and cancellation deadlines about to pass.
 */
export function buildAlerts(
  subs: Subscription[],
  from: Date = new Date(),
): Alert[] {
  const alerts: Alert[] = []

  for (const sub of subs) {
    if (sub.endDate) {
      const days = daysUntil(sub.endDate, from)
      if (withinWindow(days)) {
        alerts.push({
          id: `${sub.id}:expiry`,
          subscriptionId: sub.id,
          subscriptionName: sub.name,
          kind: 'expiry',
          date: sub.endDate,
          daysUntil: days,
          severity: severityFor(days),
        })
      }
    }

    // Only relevant when there is an actual notice period; otherwise the
    // deadline coincides with the contract end and the expiry alert covers it.
    const deadline =
      sub.cancellationPeriodDays > 0 ? cancellationDeadline(sub) : null
    if (deadline) {
      const days = daysUntil(deadline, from)
      if (withinWindow(days)) {
        alerts.push({
          id: `${sub.id}:cancellation`,
          subscriptionId: sub.id,
          subscriptionName: sub.name,
          kind: 'cancellation',
          date: deadline,
          daysUntil: days,
          severity: severityFor(days),
        })
      }
    }
  }

  // Most urgent first, so the soonest deadline is always at the top.
  return alerts.sort((a, b) => a.daysUntil - b.daysUntil)
}
