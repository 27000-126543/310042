import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Wrench, Droplets, Zap, Key, ArrowUpDown, Loader2 } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import type { RepairType, RepairStatus } from '@/mock/types'

const typeIcons: Record<RepairType, React.ReactNode> = {
  plumbing: <Droplets className="w-6 h-6" />,
  electrical: <Zap className="w-6 h-6" />,
  door: <Key className="w-6 h-6" />,
  elevator: <ArrowUpDown className="w-6 h-6" />,
  other: <Wrench className="w-6 h-6" />,
}

const typeLabels: Record<RepairType, string> = {
  plumbing: '水管维修',
  electrical: '电路维修',
  door: '门锁维修',
  elevator: '电梯维修',
  other: '其他报修',
}

const typeColors: Record<RepairType, string> = {
  plumbing: 'bg-blue-100 text-blue-600',
  electrical: 'bg-yellow-100 text-yellow-600',
  door: 'bg-purple-100 text-purple-600',
  elevator: 'bg-green-100 text-green-600',
  other: 'bg-gray-100 text-gray-600',
}

const statusFilters: { label: string; value: RepairStatus | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '待处理', value: 'pending' },
  { label: '进行中', value: 'in_progress' },
  { label: '已完成', value: 'completed' },
]

export default function Repair() {
  const navigate = useNavigate()
  const repairOrders = useStore(s => s.repairOrders)
  const repairOrdersLoading = useStore(s => s.repairOrdersLoading)
  const fetchRepairOrders = useStore(s => s.fetchRepairOrders)
  const repairWorkers = useStore(s => s.repairWorkers)
  const [activeTab, setActiveTab] = useState<RepairStatus | 'all'>('all')

  useEffect(() => {
    if (activeTab === 'all') {
      fetchRepairOrders()
    } else {
      fetchRepairOrders({ status: activeTab })
    }
  }, [activeTab])

  const getWorker = (workerId: string) => repairWorkers.find((w) => w.id === workerId)

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveTab(f.value)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-colors',
                activeTab === f.value
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {repairOrdersLoading && repairOrders.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {repairOrders.map((order) => {
            const worker = getWorker(order.workerId)
            return (
              <div
                key={order.id}
                onClick={() => navigate(`/repair/${order.id}`)}
                className="card cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', typeColors[order.type])}>
                    {typeIcons[order.type]}
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-800 mb-1">{typeLabels[order.type]}</p>
                  <p className="text-sm text-gray-500 line-clamp-2">{order.description}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                  {worker && (
                    <div className="flex items-center gap-2">
                      <img
                        src={worker.avatar}
                        alt={worker.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-xs text-gray-600">{worker.name}</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!repairOrdersLoading && repairOrders.length === 0 && (
        <div className="text-center py-12">
          <Wrench className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无报修记录</p>
        </div>
      )}

      <button
        onClick={() => navigate('/repair/new')}
        className="fixed bottom-8 right-8 w-14 h-14 bg-accent text-white rounded-full shadow-lg flex items-center justify-center hover:bg-accent/90 transition-all hover:scale-110 z-50"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  )
}
