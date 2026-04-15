import { describe, expect, it } from 'vitest'
import {
  formatMoney,
  monthlyByCategory,
  monthlyTotal,
  toMonthly,
  toYearly,
  yearlyTotal,
} from '../lib/money'
import type { Subscription } from '../types'

function sub(partial: Partial<Subscription>): Subscription {
  return {
    id: 'x',
    name: 'Test',
    amount: 0,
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

describe('toMonthly', () => {
  it('keeps monthly amounts unchanged', () => {
    expect(toMonthly(9.99, 'monthly')).toBe(9.99)
  })

  it('spreads weekly amounts over 52/12 weeks per month', () => {
    expect(toMonthly(12, 'weekly')).toBe(52)
    expect(toMonthly(10, 'weekly')).toBeCloseTo(43.333, 3)
  })

  it('splits quarterly amounts across three months', () => {
    expect(toMonthly(30, 'quarterly')).toBe(10)
  })

  it('splits yearly amounts across twelve months', () => {
    expect(toMonthly(120, 'yearly')).toBe(10)
  })
})

describe('toYearly', () => {
  it('derives the yearly figure from the monthly one', () => {
    expect(toYearly(10, 'monthly')).toBe(120)
    expect(toYearly(120, 'yearly')).toBe(120)
    expect(toYearly(30, 'quarterly')).toBe(120)
  })
})

describe('totals', () => {
  const subs = [
    sub({ amount: 10, interval: 'monthly', category: 'streaming' }),
    sub({ amount: 120, interval: 'yearly', category: 'software' }),
    sub({ amount: 30, interval: 'quarterly', category: 'streaming' }),
  ]

  it('sums monthly-equivalent cost', () => {
    expect(monthlyTotal(subs)).toBe(30)
  })

  it('sums yearly-equivalent cost', () => {
    expect(yearlyTotal(subs)).toBe(360)
  })

  it('groups monthly cost by category', () => {
    const byCat = monthlyByCategory(subs)
    expect(byCat.streaming).toBe(20)
    expect(byCat.software).toBe(10)
  })
})

describe('formatMoney', () => {
  it('formats euro amounts', () => {
    expect(formatMoney(9.99)).toBe('€9.99')
  })
})
