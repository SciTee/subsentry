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
