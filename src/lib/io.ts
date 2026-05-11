import type { Subscription } from '../types'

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
