import type { BillingInterval, Category, Subscription } from '../types'

// Everything is normalized to a monthly figure first; the yearly figure is
// derived from that. This keeps a single source of truth for the conversion.

/** Convert a single charge on a given interval to its monthly equivalent. */
export function toMonthly(amount: number, interval: BillingInterval): number {
  switch (interval) {
    case 'weekly':
      // 52 weeks spread over 12 months, not a naive 4 weeks/month
      return (amount * 52) / 12
    case 'monthly':
      return amount
    case 'quarterly':
      return amount / 3
    case 'yearly':
      return amount / 12
  }
}

/** Convert a single charge on a given interval to its yearly equivalent. */
export function toYearly(amount: number, interval: BillingInterval): number {
  return toMonthly(amount, interval) * 12
}

/** Sum of the monthly-equivalent cost of every subscription in the list. */
export function monthlyTotal(subs: Subscription[]): number {
  return subs.reduce((sum, s) => sum + toMonthly(s.amount, s.interval), 0)
}

/** Sum of the yearly-equivalent cost of every subscription in the list. */
export function yearlyTotal(subs: Subscription[]): number {
  return subs.reduce((sum, s) => sum + toYearly(s.amount, s.interval), 0)
}

/** Monthly-equivalent spend grouped by category. */
export function monthlyByCategory(
  subs: Subscription[],
): Record<Category, number> {
  const totals = {} as Record<Category, number>
  for (const s of subs) {
    totals[s.category] = (totals[s.category] ?? 0) + toMonthly(s.amount, s.interval)
  }
  return totals
}

/** Format an amount as a currency string, e.g. 9.99 EUR -> "€9.99". */
export function formatMoney(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency,
  }).format(amount)
}
