// Core domain types for SubSentry.
//
// A Subscription is any recurring expense the user wants to keep an eye on:
// streaming services, SaaS tools, insurance, mobile contracts, gym, licenses.

export type BillingInterval = 'weekly' | 'monthly' | 'quarterly' | 'yearly'

export type Category =
  | 'streaming'
  | 'software'
  | 'insurance'
  | 'mobile'
  | 'fitness'
  | 'utilities'
  | 'other'

export interface Subscription {
  id: string
  /** Display name, e.g. "Netflix" or "Gym membership". */
  name: string
  /** Amount charged per billing interval, in the user's currency. */
  amount: number
  /** ISO 4217 code, e.g. "EUR". Single currency per app for now. */
  currency: string
  interval: BillingInterval
  /** ISO date (YYYY-MM-DD) the subscription started / first charged. */
  startDate: string
  /** ISO date the contract ends, or null for open-ended subscriptions. */
  endDate: string | null
  /**
   * Notice period in days that must be observed before the contract end
   * to cancel in time. 0 means it can be cancelled any time.
   */
  cancellationPeriodDays: number
  category: Category
  notes?: string
  /** ISO timestamp for record bookkeeping. */
  createdAt: string
  updatedAt: string
}

export const BILLING_INTERVALS: BillingInterval[] = [
  'weekly',
  'monthly',
  'quarterly',
  'yearly',
]

export const CATEGORIES: Category[] = [
  'streaming',
  'software',
  'insurance',
  'mobile',
  'fitness',
  'utilities',
  'other',
]

export const CATEGORY_LABELS: Record<Category, string> = {
  streaming: 'Streaming',
  software: 'Software',
  insurance: 'Insurance',
  mobile: 'Mobile',
  fitness: 'Fitness',
  utilities: 'Utilities',
  other: 'Other',
}
