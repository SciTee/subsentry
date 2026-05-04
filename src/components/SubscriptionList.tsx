import type { Subscription } from '../types'
import { SubscriptionCard } from './SubscriptionCard'

interface Props {
  subscriptions: Subscription[]
  onEdit: (sub: Subscription) => void
  onDelete: (id: string) => void
}

export function SubscriptionList({ subscriptions, onEdit, onDelete }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {subscriptions.map((sub) => (
        <SubscriptionCard
          key={sub.id}
          sub={sub}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
