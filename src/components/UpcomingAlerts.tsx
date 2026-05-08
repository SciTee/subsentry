import type { Subscription } from '../types'
import { buildAlerts, type Alert, type AlertSeverity } from '../lib/alerts'

interface Props {
  subscriptions: Subscription[]
}

const SEVERITY_STYLES: Record<AlertSeverity, string> = {
  critical:
    'border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300',
  warning:
    'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300',
  info: 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300',
}

function describe(alert: Alert): string {
  const when =
    alert.daysUntil === 0
      ? 'today'
      : alert.daysUntil === 1
        ? 'in 1 day'
        : `in ${alert.daysUntil} days`
  if (alert.kind === 'expiry') {
    return `Contract ends ${when} (${alert.date})`
  }
  return `Cancellation deadline ${when} (${alert.date})`
}

export function UpcomingAlerts({ subscriptions }: Props) {
  const alerts = buildAlerts(subscriptions)

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-3 text-sm font-medium text-slate-500">
        Upcoming deadlines
      </h2>
      {alerts.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          Nothing coming up in the next {30} days.
        </p>
      ) : (
        <ul className="space-y-2">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className={`rounded-md border px-3 py-2 text-sm ${SEVERITY_STYLES[alert.severity]}`}
            >
              <span className="font-semibold">{alert.subscriptionName}</span>
              {' — '}
              {describe(alert)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
