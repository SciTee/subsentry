import { describe, expect, it } from 'vitest'
import {
  cancellationDeadline,
  daysUntil,
  nextDueDate,
} from '../lib/dates'
import type { Subscription } from '../types'

function sub(partial: Partial<Subscription>): Subscription {
  return {
    id: 'x',
    name: 'Test',
    amount: 10,
    currency: 'EUR',
    interval: 'monthly',
    startDate: '2026-01-01',
    endDate: null,
    cancellationPeriodDays: 0,
    category: 'other',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  }
}

describe('daysUntil', () => {
  it('counts whole calendar days ahead', () => {
    expect(daysUntil('2026-04-20', new Date('2026-04-16T10:00:00'))).toBe(4)
  })

  it('is negative for past dates', () => {
    expect(daysUntil('2026-04-10', new Date('2026-04-16T10:00:00'))).toBe(-6)
  })

  it('ignores the time of day', () => {
    expect(daysUntil('2026-04-17', new Date('2026-04-16T23:30:00'))).toBe(1)
  })
})

describe('nextDueDate', () => {
  it('returns the start date when nothing has elapsed yet', () => {
    expect(nextDueDate(sub({ startDate: '2026-05-01' }), new Date('2026-04-16'))).toBe(
      '2026-05-01',
    )
  })

  it('rolls a month-end start forward without overshooting', () => {
    const s = sub({ startDate: '2026-01-31', interval: 'monthly' })
    expect(nextDueDate(s, new Date('2026-03-01'))).toBe('2026-03-28')
  })

  it('handles a leap-day yearly start', () => {
    const s = sub({ startDate: '2024-02-29', interval: 'yearly' })
    expect(nextDueDate(s, new Date('2025-01-01'))).toBe('2025-02-28')
  })

  it('steps weekly intervals', () => {
    const s = sub({ startDate: '2026-04-01', interval: 'weekly' })
    expect(nextDueDate(s, new Date('2026-04-16'))).toBe('2026-04-22')
  })
})

describe('cancellationDeadline', () => {
  it('subtracts the notice period from the contract end', () => {
    const s = sub({ endDate: '2026-03-05', cancellationPeriodDays: 10 })
    expect(cancellationDeadline(s)).toBe('2026-02-23')
  })

  it('is null for open-ended contracts', () => {
    expect(cancellationDeadline(sub({ endDate: null }))).toBeNull()
  })
})
