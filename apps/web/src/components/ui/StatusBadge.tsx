import { Badge } from "./Badge"
import { OrderStatus } from "@store/types"

interface StatusBadgeProps {
  status: OrderStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusConfig: Record<OrderStatus, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
    PENDING: { text: 'Pending Payment', variant: 'warning' },
    PROCESSING: { text: 'Processing', variant: 'secondary' },
    SHIPPED: { text: 'Shipped', variant: 'default' },
    DELIVERED: { text: 'Delivered', variant: 'success' },
    CANCELLED: { text: 'Cancelled', variant: 'destructive' },
  }

  const config = statusConfig[status] || { text: status, variant: 'outline' }

  return (
    <Badge variant={config.variant} className="capitalize px-3 py-1 font-medium tracking-wide">
      {config.text}
    </Badge>
  )
}
