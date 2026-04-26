import { CATEGORY_LABELS, type Subscription } from '../types'
import { formatMoney, toMonthly } from '../lib/money'
import { nextDueDate } from '../lib/dates'

interface Props {
  sub: Subscription
  onEdit: (sub: Subscription) => void
  onDelete: (id: string) => void
}

export function SubscriptionCard({ sub, onEdit, onDelete }: Props) {
  const monthly = toMonthly(sub.amount, sub.interval)

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{sub.name}</h3>
          <span className="mt-0.5 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {CATEGORY_LABELS[sub.category]}
          </span>
        </div>
        <div className="text-right">
          <div className="font-semibold">
            {formatMoney(sub.amount, sub.currency)}
          </div>
          <div className="text-xs text-slate-500">/ {sub.interval}</div>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-y-1 text-sm">
        <dt className="text-slate-500">Per month</dt>
        <dd className="text-right">{formatMoney(monthly, sub.currency)}</dd>
        <dt className="text-slate-500">Next payment</dt>
        <dd className="text-right">{nextDueDate(sub)}</dd>
      </dl>

      <div className="mt-3 flex justify-end gap-3 text-sm">
        <button
          onClick={() => onEdit(sub)}
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(sub.id)}
          className="text-red-600 hover:underline dark:text-red-400"
        >
          Delete
        </button>
      </div>
    </article>
  )
}
