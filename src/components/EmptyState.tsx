interface Props {
  onAdd: () => void
  onLoadExamples: () => void
}

export function EmptyState({ onAdd, onLoadExamples }: Props) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
      <h2 className="text-lg font-semibold">No subscriptions yet</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        Add your first subscription to see what you spend per month and never
        miss a cancellation deadline again.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          onClick={onAdd}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Add subscription
        </button>
        <button
          onClick={onLoadExamples}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700"
        >
          Load examples
        </button>
      </div>
    </div>
  )
}
