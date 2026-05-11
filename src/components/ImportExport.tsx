import { useSubscriptions } from '../store/useSubscriptions'
import { downloadJSON, serializeSubscriptions } from '../lib/io'

export function ImportExport() {
  const subscriptions = useSubscriptions((s) => s.subscriptions)

  function handleExport() {
    const today = new Date().toISOString().slice(0, 10)
    downloadJSON(
      `subsentry-export-${today}.json`,
      serializeSubscriptions(subscriptions),
    )
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={handleExport}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
      >
        Export JSON
      </button>
    </div>
  )
}
