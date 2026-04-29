import { useState, type FormEvent } from 'react'
import {
  BILLING_INTERVALS,
  CATEGORIES,
  CATEGORY_LABELS,
  type Subscription,
} from '../types'
import type { SubscriptionInput } from '../store/useSubscriptions'

interface Props {
  initial?: Subscription | null
  onSubmit: (input: SubscriptionInput) => void
  onCancel?: () => void
}

const field =
  'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm ' +
  'shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 ' +
  'dark:border-slate-700 dark:bg-slate-800'

const label = 'block text-sm font-medium text-slate-700 dark:text-slate-300'

function Err({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-red-600 dark:text-red-400">{message}</p>
}

function blankForm(initial?: Subscription | null) {
  return {
    name: initial?.name ?? '',
    amount: initial ? String(initial.amount) : '',
    currency: initial?.currency ?? 'EUR',
    interval: initial?.interval ?? 'monthly',
    category: initial?.category ?? 'other',
    startDate: initial?.startDate ?? '',
    endDate: initial?.endDate ?? '',
    cancellationPeriodDays: initial
      ? String(initial.cancellationPeriodDays)
      : '0',
    notes: initial?.notes ?? '',
  }
}

type Errors = Partial<Record<keyof ReturnType<typeof blankForm>, string>>

function validate(form: ReturnType<typeof blankForm>): Errors {
  const errors: Errors = {}
  if (!form.name.trim()) errors.name = 'Name is required'
  const amount = Number(form.amount)
  if (!form.amount || Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Enter an amount greater than 0'
  }
  if (!form.startDate) errors.startDate = 'Start date is required'
  if (form.endDate && form.startDate && form.endDate < form.startDate) {
    errors.endDate = 'Contract end cannot be before the start date'
  }
  if (Number(form.cancellationPeriodDays) < 0) {
    errors.cancellationPeriodDays = 'Notice period cannot be negative'
  }
  return errors
}

export function SubscriptionForm({ initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState(() => blankForm(initial))
  const [errors, setErrors] = useState<Errors>({})

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    onSubmit({
      name: form.name.trim(),
      amount: Number(form.amount),
      currency: form.currency,
      interval: form.interval as Subscription['interval'],
      category: form.category as Subscription['category'],
      startDate: form.startDate,
      endDate: form.endDate || null,
      cancellationPeriodDays: Number(form.cancellationPeriodDays),
      notes: form.notes.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={label} htmlFor="name">
          Name
        </label>
        <input
          id="name"
          className={field}
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Netflix"
        />
        <Err message={errors.name} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label} htmlFor="amount">
            Amount
          </label>
          <input
            id="amount"
            type="number"
            step="0.01"
            className={field}
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            placeholder="9.99"
          />
          <Err message={errors.amount} />
        </div>
        <div>
          <label className={label} htmlFor="currency">
            Currency
          </label>
          <select
            id="currency"
            className={field}
            value={form.currency}
            onChange={(e) => set('currency', e.target.value)}
          >
            {['EUR', 'USD', 'GBP', 'CHF'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label} htmlFor="interval">
            Billing interval
          </label>
          <select
            id="interval"
            className={field}
            value={form.interval}
            onChange={(e) => set('interval', e.target.value)}
          >
            {BILLING_INTERVALS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="category">
            Category
          </label>
          <select
            id="category"
            className={field}
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={label} htmlFor="startDate">
            Start date
          </label>
          <input
            id="startDate"
            type="date"
            className={field}
            value={form.startDate}
            onChange={(e) => set('startDate', e.target.value)}
          />
          <Err message={errors.startDate} />
        </div>
        <div>
          <label className={label} htmlFor="endDate">
            Contract end (optional)
          </label>
          <input
            id="endDate"
            type="date"
            className={field}
            value={form.endDate}
            onChange={(e) => set('endDate', e.target.value)}
          />
          <Err message={errors.endDate} />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="cancel">
          Cancellation notice (days)
        </label>
        <input
          id="cancel"
          type="number"
          className={field}
          value={form.cancellationPeriodDays}
          onChange={(e) => set('cancellationPeriodDays', e.target.value)}
        />
        <Err message={errors.cancellationPeriodDays} />
      </div>

      <div>
        <label className={label} htmlFor="notes">
          Notes
        </label>
        <textarea
          id="notes"
          className={field}
          rows={2}
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          {initial ? 'Save changes' : 'Add subscription'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
