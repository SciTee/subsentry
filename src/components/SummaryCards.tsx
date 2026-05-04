import type { Subscription } from '../types'
import { formatMoney, monthlyTotal, yearlyTotal } from '../lib/money'
import { isActive } from '../lib/dates'

interface Props {
  subscriptions: Subscription[]
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-bold tracking-tight">{value}</div>
    </div>
  )
}

export function SummaryCards({ subscriptions }: Props) {
  const active = subscriptions.filter((s) => isActive(s))
  const currency = active[0]?.currency ?? 'EUR'

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card
        label="Per month"
        value={formatMoney(monthlyTotal(active), currency)}
      />
      <Card
        label="Per year"
        value={formatMoney(yearlyTotal(active), currency)}
      />
      <Card label="Active subscriptions" value={String(active.length)} />
    </div>
  )
}
