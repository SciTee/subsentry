import { describe, expect, it } from 'vitest'
import { buildAlerts } from '../lib/alerts'
import type { Subscription } from '../types'

const FROM = new Date('2026-05-05T12:00:00')

function sub(partial: Partial<Subscription>): Subscription {
  return {
    id: 'x',
    name: 'Test',
    amount: 10,
    currency: 'EUR',
    interval: 'monthly',
    startDate: '2025-01-01',
    endDate: null,
    cancellationPeriodDays: 0,
    category: 'other',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
    ...partial,
  }
}

describe('buildAlerts', () => {
  it('warns when a contract ends inside the window', () => {
    const alerts = buildAlerts([sub({ id: 'a', endDate: '2026-05-15' })], FROM)
    expect(alerts).toHaveLength(1)
    expect(alerts[0].kind).toBe('expiry')
    expect(alerts[0].daysUntil).toBe(10)
  })

  it('ignores contracts ending far in the future', () => {
    const alerts = buildAlerts([sub({ id: 'b', endDate: '2026-08-13' })], FROM)
    expect(alerts).toHaveLength(0)
  })

  it('raises a cancellation alert without an expiry alert', () => {
    // Contract ends 2026-06-20 (46 days out, outside window) but the 30-day
    // notice period means the deadline is 2026-05-21 (16 days out).
    const alerts = buildAlerts(
      [sub({ id: 'c', endDate: '2026-06-20', cancellationPeriodDays: 30 })],
      FROM,
    )
    expect(alerts).toHaveLength(1)
    expect(alerts[0].kind).toBe('cancellation')
    expect(alerts[0].date).toBe('2026-05-21')
  })

  it('grades severity by how soon the date is', () => {
    const critical = buildAlerts([sub({ endDate: '2026-05-07' })], FROM)
    const warning = buildAlerts([sub({ endDate: '2026-05-11' })], FROM)
    const info = buildAlerts([sub({ endDate: '2026-05-20' })], FROM)
    expect(critical[0].severity).toBe('critical')
    expect(warning[0].severity).toBe('warning')
    expect(info[0].severity).toBe('info')
  })

  it('still alerts on the very last day (0 days left)', () => {
    // Deadline is today: end 2026-06-04 minus 30 days notice = 2026-05-05.
    const alerts = buildAlerts(
      [sub({ id: 'd', endDate: '2026-06-04', cancellationPeriodDays: 30 })],
      FROM,
    )
    const cancellation = alerts.find((a) => a.kind === 'cancellation')
    expect(cancellation?.daysUntil).toBe(0)
    expect(cancellation?.severity).toBe('critical')
  })

  it('produces nothing for open-ended subscriptions', () => {
    expect(buildAlerts([sub({ endDate: null })], FROM)).toHaveLength(0)
  })

  it('orders alerts by urgency, soonest first', () => {
    const alerts = buildAlerts(
      [
        sub({ id: 'far', endDate: '2026-05-25' }),
        sub({ id: 'near', endDate: '2026-05-08' }),
        sub({ id: 'mid', endDate: '2026-05-20' }),
      ],
      FROM,
    )
    expect(alerts.map((a) => a.daysUntil)).toEqual([3, 15, 20])
  })
})
