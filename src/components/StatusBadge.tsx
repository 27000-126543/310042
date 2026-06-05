import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  type?: 'repair' | 'visitor' | 'express' | 'parking' | 'aid' | 'activity'
  children?: React.ReactNode
}

const statusMap: Record<string, { text: string; className: string }> = {
  pending: { text: '待处理', className: 'status-badge-pending' },
  assigned: { text: '已派单', className: 'status-badge-progress' },
  in_progress: { text: '进行中', className: 'status-badge-progress' },
  completed: { text: '已完成', className: 'status-badge-completed' },
  arrived: { text: '已到达', className: 'status-badge-arrived' },
  expired: { text: '已过期', className: 'status-badge-expired' },
  overdue: { text: '滞留', className: 'status-badge-expired' },
  deposited: { text: '待取件', className: 'status-badge-pending' },
  collected: { text: '已取件', className: 'status-badge-collected' },
  available: { text: '可租用', className: 'status-badge-available' },
  occupied: { text: '已占用', className: 'status-badge-occupied' },
  shared: { text: '共享中', className: 'status-badge-available' },
  open: { text: '招募中', className: 'status-badge-pending' },
  accepted: { text: '已接单', className: 'status-badge-progress' },
  upcoming: { text: '即将开始', className: 'status-badge-pending' },
  ongoing: { text: '进行中', className: 'status-badge-progress' },
  ended: { text: '已结束', className: 'status-badge-cancelled' },
  rented: { text: '已租用', className: 'status-badge-occupied' },
  confirmed: { text: '已确认', className: 'status-badge-confirmed' },
}

export default function StatusBadge({ status, children }: StatusBadgeProps) {
  const mapped = statusMap[status] || { text: status, className: 'status-badge-cancelled' }

  return (
    <span className={cn('status-badge', mapped.className)}>
      {children || mapped.text}
    </span>
  )
}
