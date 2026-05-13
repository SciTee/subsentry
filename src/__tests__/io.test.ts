import { describe, expect, it } from 'vitest'
import { parseImport, serializeSubscriptions } from '../lib/io'
import type { Subscription } from '../types'

const netflix: Subscription = {
  id: 'abc',
  name: 'Netflix',
  amount: 17.99,
  currency: 'EUR',
  interval: 'monthly',
  startDate: '2026-01-01',
  endDate: null,
  cancellationPeriodDays: 0,
  category: 'streaming',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

describe('serialize + parse round trip', () => {
  it('parses back exactly what it wrote', () => {
    const json = serializeSubscriptions([netflix], new Date('2026-05-13'))
    expect(parseImport(json)).toEqual([netflix])
  })
})

describe('parseImport error handling', () => {
  it('rejects non-JSON input', () => {
    expect(() => parseImport('not json {')).toThrow('File is not valid JSON.')
  })

  it('rejects a file without a subscriptions array', () => {
    expect(() => parseImport('{"app":"subsentry"}')).toThrow(
      'Missing a "subscriptions" array.',
    )
  })

  it('rejects an unknown interval and names the offending entry', () => {
    const json = JSON.stringify({
      subscriptions: [{ ...netflix, interval: 'fortnightly' }],
    })
    expect(() => parseImport(json)).toThrow(/Subscription #1.*fortnightly/)
  })

  it('rejects a missing name', () => {
    const json = JSON.stringify({ subscriptions: [{ ...netflix, name: '' }] })
    expect(() => parseImport(json)).toThrow('Subscription #1 is missing a name.')
  })

  it('rejects an invalid amount', () => {
    const json = JSON.stringify({
      subscriptions: [{ ...netflix, amount: 'free' }],
    })
    expect(() => parseImport(json)).toThrow(/Subscription #1 has an invalid amount/)
  })

  it('fills missing id and timestamps with defaults', () => {
    const json = JSON.stringify({
      subscriptions: [
        {
          name: 'Spotify',
          amount: 10.99,
          currency: 'EUR',
          interval: 'monthly',
          startDate: '2026-01-01',
          category: 'streaming',
        },
      ],
    })
    const [sub] = parseImport(json)
    expect(sub.id).toBeTruthy()
    expect(sub.endDate).toBeNull()
    expect(sub.cancellationPeriodDays).toBe(0)
    expect(sub.createdAt).toBeTruthy()
  })
})
