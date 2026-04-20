import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Subscription } from '../types'

// Local-first storage. Everything lives in the browser's IndexedDB; no data
// ever leaves the device. The JSON import/export is the only way data moves.

interface SubSentryDB extends DBSchema {
  subscriptions: {
    key: string
    value: Subscription
    indexes: { 'by-category': string }
  }
}

const DB_NAME = 'subsentry'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<SubSentryDB>> | null = null

export function getDB(): Promise<IDBPDatabase<SubSentryDB>> {
  if (!dbPromise) {
    dbPromise = openDB<SubSentryDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('subscriptions', { keyPath: 'id' })
        store.createIndex('by-category', 'category')
      },
    })
  }
  return dbPromise
}

/** All stored subscriptions, sorted by name for a stable order. */
export async function listSubscriptions(): Promise<Subscription[]> {
  const db = await getDB()
  const all = await db.getAll('subscriptions')
  return all.sort((a, b) => a.name.localeCompare(b.name))
}

export async function getSubscription(
  id: string,
): Promise<Subscription | undefined> {
  const db = await getDB()
  return db.get('subscriptions', id)
}

/** Insert or update a subscription (keyed by id). */
export async function putSubscription(sub: Subscription): Promise<void> {
  const db = await getDB()
  await db.put('subscriptions', sub)
}

export async function removeSubscription(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('subscriptions', id)
}

/** Replace the whole store in a single transaction. */
export async function replaceAll(subs: Subscription[]): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('subscriptions', 'readwrite')
  await tx.store.clear()
  for (const sub of subs) {
    await tx.store.put(sub)
  }
  await tx.done
}

export async function clearAll(): Promise<void> {
  const db = await getDB()
  await db.clear('subscriptions')
}
