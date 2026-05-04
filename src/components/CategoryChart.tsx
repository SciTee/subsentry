import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { CATEGORY_LABELS, type Category, type Subscription } from '../types'
import { formatMoney, monthlyByCategory } from '../lib/money'
import { isActive } from '../lib/dates'

interface Props {
  subscriptions: Subscription[]
}

const COLORS: Record<Category, string> = {
  streaming: '#ef4444',
  software: '#3b82f6',
  insurance: '#10b981',
  mobile: '#f59e0b',
  fitness: '#8b5cf6',
  utilities: '#06b6d4',
  other: '#64748b',
}

export function CategoryChart({ subscriptions }: Props) {
  const active = subscriptions.filter((s) => isActive(s))
  const byCategory = monthlyByCategory(active)
  const currency = active[0]?.currency ?? 'EUR'

  const data = (Object.keys(byCategory) as Category[])
    .map((category) => ({
      category,
      name: CATEGORY_LABELS[category],
      value: Math.round(byCategory[category] * 100) / 100,
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-2 text-sm font-medium text-slate-500">
        Monthly spend by category
      </h2>
      {data.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">
          No active subscriptions to chart yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
            >
              {data.map((d) => (
                <Cell key={d.category} fill={COLORS[d.category]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatMoney(value, currency)}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
