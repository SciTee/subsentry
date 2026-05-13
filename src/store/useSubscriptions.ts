import { create } from 'zustand'
import type { Subscription } from '../types'
import * as db from './db'

/** The editable fields of a subscription — id and timestamps are managed. */
export type SubscriptionInput = Omit<
  Subscription,
  'id' | 'createdAt' | 'updatedAt'
>

interface SubscriptionState {
  subscriptions: Subscription[]
  hydrated: boolean
  /** Load everything from IndexedDB into memory. Call once on startup. */
  hydrate: () => Promise<void>
  add: (input: SubscriptionInput) => Promise<Subscription>
  update: (id: string, patch: Partial<SubscriptionInput>) => Promise<void>
  remove: (id: string) => Promise<void>
  /** Replace the entire collection (used by JSON import). */
  replaceAll: (subs: Subscription[]) => Promise<void>
  /** Merge imported subscriptions in, with imported entries winning on id. */
  merge: (subs: Subscription[]) => Promise<void>
}

function nowISO(): string {
  return new Date().toISOString()
}

function sortByName(subs: Subscription[]): Subscription[] {
  return [...subs].sort((a, b) => a.name.localeCompare(b.name))
}

export const useSubscriptions = create<SubscriptionState>((set, get) => ({
  subscriptions: [],
  hydrated: false,

  async hydrate() {
    const subscriptions = await db.listSubscriptions()
    set({ subscriptions, hydrated: true })
  },

  async add(input) {
    const sub: Subscription = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: nowISO(),
      updatedAt: nowISO(),
    }
    await db.putSubscription(sub)
    set({ subscriptions: sortByName([...get().subscriptions, sub]) })
    return sub
  },

  async update(id, patch) {
    const existing = get().subscriptions.find((s) => s.id === id)
    if (!existing) return
    const updated: Subscription = {
      ...existing,
      ...patch,
      updatedAt: nowISO(),
    }
    await db.putSubscription(updated)
    set({
      subscriptions: sortByName(
        get().subscriptions.map((s) => (s.id === id ? updated : s)),
      ),
    })
  },

  async remove(id) {
    await db.removeSubscription(id)
    set({ subscriptions: get().subscriptions.filter((s) => s.id !== id) })
  },

  async replaceAll(subs) {
    await db.replaceAll(subs)
    set({ subscriptions: sortByName(subs) })
  },

  async merge(subs) {
    const byId = new Map(get().subscriptions.map((s) => [s.id, s]))
    for (const sub of subs) {
      byId.set(sub.id, sub)
    }
    const merged = [...byId.values()]
    await db.replaceAll(merged)
    set({ subscriptions: sortByName(merged) })
  },
}))
