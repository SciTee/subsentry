import {
  BILLING_INTERVALS,
  CATEGORIES,
  type BillingInterval,
  type Category,
  type Subscription,
} from '../types'

// JSON import/export — the only way data moves in or out of SubSentry. The
// shape is versioned so future imports can migrate older files if needed.

export const EXPORT_VERSION = 1

export interface ExportFile {
  app: 'subsentry'
  version: number
  exportedAt: string
  subscriptions: Subscription[]
}

export function serializeSubscriptions(
  subs: Subscription[],
  now: Date = new Date(),
): string {
  const file: ExportFile = {
    app: 'subsentry',
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    subscriptions: subs,
  }
  return JSON.stringify(file, null, 2)
}

function validateSubscription(raw: unknown, index: number): Subscription {
  const where = `Subscription #${index + 1}`
  if (typeof raw !== 'object' || raw === null) {
    throw new Error(`${where} is not an object.`)
  }
  const r = raw as Record<string, unknown>

  if (typeof r.name !== 'string' || !r.name.trim()) {
    throw new Error(`${where} is missing a name.`)
  }
  if (typeof r.amount !== 'number' || !Number.isFinite(r.amount)) {
    throw new Error(`${where} has an invalid amount.`)
  }
  if (!BILLING_INTERVALS.includes(r.interval as BillingInterval)) {
    throw new Error(`${where} has an unknown interval "${String(r.interval)}".`)
  }
  if (!CATEGORIES.includes(r.category as Category)) {
    throw new Error(`${where} has an unknown category "${String(r.category)}".`)
  }
  if (typeof r.startDate !== 'string') {
    throw new Error(`${where} is missing a start date.`)
  }

  const now = new Date().toISOString()
  return {
    id: typeof r.id === 'string' ? r.id : crypto.randomUUID(),
    name: r.name.trim(),
    amount: r.amount,
    currency: typeof r.currency === 'string' ? r.currency : 'EUR',
    interval: r.interval as BillingInterval,
    startDate: r.startDate,
    endDate: typeof r.endDate === 'string' ? r.endDate : null,
    cancellationPeriodDays:
      typeof r.cancellationPeriodDays === 'number'
        ? r.cancellationPeriodDays
        : 0,
    category: r.category as Category,
    notes: typeof r.notes === 'string' ? r.notes : undefined,
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : now,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : now,
  }
}

/**
 * Parse and validate an export file. Throws an Error with a human-readable
 * message if the JSON is malformed or any subscription fails validation.
 */
export function parseImport(text: string): Subscription[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('File is not valid JSON.')
  }
  if (typeof data !== 'object' || data === null) {
    throw new Error('Expected a JSON object with a "subscriptions" array.')
  }
  const subs = (data as Record<string, unknown>).subscriptions
  if (!Array.isArray(subs)) {
    throw new Error('Missing a "subscriptions" array.')
  }
  return subs.map(validateSubscription)
}

/** Trigger a browser download of the given text as a file. */
export function downloadJSON(filename: string, contents: string): void {
  const blob = new Blob([contents], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
