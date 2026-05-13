import { useRef, useState } from 'react'
import type { Subscription } from '../types'
import { useSubscriptions } from '../store/useSubscriptions'
import { downloadJSON, parseImport, serializeSubscriptions } from '../lib/io'

export function ImportExport() {
  const subscriptions = useSubscriptions((s) => s.subscriptions)
  const replaceAll = useSubscriptions((s) => s.replaceAll)
  const merge = useSubscriptions((s) => s.merge)
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<Subscription[] | null>(null)

  function handleExport() {
    const today = new Date().toISOString().slice(0, 10)
    downloadJSON(
      `subsentry-export-${today}.json`,
      serializeSubscriptions(subscriptions),
    )
  }

  async function handleFile(file: File) {
    setError(null)
    let imported: Subscription[]
    try {
      imported = parseImport(await file.text())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.')
      return
    }
    // Nothing to reconcile yet — just load it. Otherwise ask the user.
    if (subscriptions.length === 0) {
      await replaceAll(imported)
    } else {
      setPending(imported)
    }
  }

  async function resolve(mode: 'merge' | 'replace') {
    if (!pending) return
    if (mode === 'merge') {
      await merge(pending)
    } else {
      await replaceAll(pending)
    }
    setPending(null)
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <button
          onClick={handleExport}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Export JSON
        </button>
        <button
          onClick={() => fileInput.current?.click()}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          Import JSON
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
            e.target.value = ''
          }}
        />
      </div>

      {pending && (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">
            Import {pending.length} subscriptions —
          </span>
          <button
            onClick={() => resolve('merge')}
            className="font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            merge
          </button>
          <button
            onClick={() => resolve('replace')}
            className="font-medium text-red-600 hover:underline dark:text-red-400"
          >
            replace all
          </button>
          <button
            onClick={() => setPending(null)}
            className="text-slate-400 hover:underline"
          >
            cancel
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}
