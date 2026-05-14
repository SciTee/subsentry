import { Dashboard } from './pages/Dashboard'
import { ImportExport } from './components/ImportExport'
import { ThemeToggle } from './components/ThemeToggle'

function App() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">SubSentry</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Keep track of your subscriptions.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <ThemeToggle />
          <ImportExport />
        </div>
      </header>
      <Dashboard />
    </main>
  )
}

export default App
