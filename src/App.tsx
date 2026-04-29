import { useEffect, useState } from 'react'
import type { Subscription } from './types'
import { useSubscriptions } from './store/useSubscriptions'
import { SubscriptionForm } from './components/SubscriptionForm'
import { SubscriptionList } from './components/SubscriptionList'
import { EmptyState } from './components/EmptyState'
import { EXAMPLE_SUBSCRIPTIONS } from './lib/examples'

function App() {
  const { subscriptions, hydrated, hydrate, add, update, remove } =
    useSubscriptions()
  const [editing, setEditing] = useState<Subscription | null>(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  function openCreate() {
    setEditing(null)
    setShowForm(true)
  }

  function openEdit(sub: Subscription) {
    setEditing(sub)
    setShowForm(true)
  }

  async function handleSubmit(
    input: Parameters<typeof add>[0],
  ): Promise<void> {
    if (editing) {
      await update(editing.id, input)
    } else {
      await add(input)
    }
    setShowForm(false)
    setEditing(null)
  }

  async function loadExamples() {
    for (const example of EXAMPLE_SUBSCRIPTIONS) {
      await add(example)
    }
  }

  const isEmpty = hydrated && subscriptions.length === 0

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SubSentry</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Keep track of your subscriptions.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Add subscription
        </button>
      </header>

      {showForm && (
        <section className="mb-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold">
            {editing ? 'Edit subscription' : 'New subscription'}
          </h2>
          <SubscriptionForm
            initial={editing}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false)
              setEditing(null)
            }}
          />
        </section>
      )}

      {isEmpty && !showForm ? (
        <EmptyState onAdd={openCreate} onLoadExamples={loadExamples} />
      ) : (
        <SubscriptionList
          subscriptions={subscriptions}
          onEdit={openEdit}
          onDelete={remove}
        />
      )}
    </main>
  )
}

export default App
