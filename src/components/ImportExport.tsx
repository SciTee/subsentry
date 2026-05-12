import { useRef, useState } from 'react'
import { useSubscriptions } from '../store/useSubscriptions'
import { downloadJSON, parseImport, serializeSubscriptions } from '../lib/io'

export function ImportExport() {
  const subscriptions = useSubscriptions((s) => s.subscriptions)
  const replaceAll = useSubscriptions((s) => s.replaceAll)
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  function handleExport() {
    const today = new Date().toISOString().slice(0, 10)
    downloadJSON(
      `subsentry-export-${today}.json`,
      serializeSubscriptions(subscriptions),
    )
  }

  async function handleFile(file: File) {
    setError(null)
    try {
      const imported = parseImport(await file.text())
      await replaceAll(imported)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.')
    }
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
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}
