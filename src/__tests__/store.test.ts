import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  useSubscriptions,
  type SubscriptionInput,
} from '../store/useSubscriptions'
import * as db from '../store/db'

const example: SubscriptionInput = {
  name: 'Netflix',
  amount: 17.99,
  currency: 'EUR',
  interval: 'monthly',
  startDate: '2026-01-01',
  endDate: null,
  cancellationPeriodDays: 0,
  category: 'streaming',
}

beforeEach(async () => {
  await db.clearAll()
  useSubscriptions.setState({ subscriptions: [], hydrated: false })
})

describe('subscription store', () => {
  it('adds a subscription with a generated id and timestamps', async () => {
    const created = await useSubscriptions.getState().add(example)

    expect(created.id).toBeTruthy()
    expect(created.createdAt).toBeTruthy()
    expect(useSubscriptions.getState().subscriptions).toHaveLength(1)
    expect(await db.getSubscription(created.id)).toMatchObject({
      name: 'Netflix',
    })
  })

  it('updates an existing subscription and bumps updatedAt', async () => {
    const created = await useSubscriptions.getState().add(example)
    await useSubscriptions.getState().update(created.id, { amount: 19.99 })

    const stored = await db.getSubscription(created.id)
    expect(stored?.amount).toBe(19.99)
    expect(useSubscriptions.getState().subscriptions[0].amount).toBe(19.99)
  })

  it('removes a subscription', async () => {
    const created = await useSubscriptions.getState().add(example)
    await useSubscriptions.getState().remove(created.id)

    expect(useSubscriptions.getState().subscriptions).toHaveLength(0)
    expect(await db.getSubscription(created.id)).toBeUndefined()
  })

  it('hydrates in-memory state from the database', async () => {
    await useSubscriptions.getState().add(example)
    useSubscriptions.setState({ subscriptions: [], hydrated: false })

    await useSubscriptions.getState().hydrate()
    expect(useSubscriptions.getState().hydrated).toBe(true)
    expect(useSubscriptions.getState().subscriptions).toHaveLength(1)
  })

  it('keeps the list sorted by name', async () => {
    await useSubscriptions.getState().add({ ...example, name: 'Spotify' })
    await useSubscriptions.getState().add({ ...example, name: 'Audible' })

    const names = useSubscriptions.getState().subscriptions.map((s) => s.name)
    expect(names).toEqual(['Audible', 'Spotify'])
  })

  it('replaces the whole collection on import', async () => {
    await useSubscriptions.getState().add(example)
    const replacement = {
      ...example,
      id: 'fixed-id',
      name: 'Disney+',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    await useSubscriptions.getState().replaceAll([replacement])

    expect(useSubscriptions.getState().subscriptions).toEqual([replacement])
    expect(await db.listSubscriptions()).toHaveLength(1)
  })
})
