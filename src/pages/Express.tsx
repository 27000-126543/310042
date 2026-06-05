import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Package, Bell, Clock } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import type { ExpressStatus } from '@/mock/types'

const statusFilters: { label: string; value: ExpressStatus | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '待取件', value: 'deposited' },
  { label: '已取件', value: 'collected' },
  { label: '滞留件', value: 'overdue' },
]

export default function Express() {
  const navigate = useNavigate()
  const { expresses, expressesLoading, fetchExpresses, checkOverdueExpress, currentUser, selectedBuilding } = useStore()
  const [filter, setFilter] = useState<ExpressStatus | 'all'>('all')

  useEffect(() => {
    fetchExpresses(filter === 'all' ? undefined : filter)
  }, [filter])

  useEffect(() => {
    checkOverdueExpress()
  }, [])

  const filteredExpresses = expresses.filter((e) => {
    const buildingMatch =
      currentUser?.role !== 'property_manager' ||
      selectedBuilding === '' ||
      e.residentId === selectedBuilding
    return buildingMatch
  })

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

  const handleRemind = async (expressId: string) => {
    await checkOverdueExpress()
    alert('已发送取件提醒！')
  }

  const isOverdue = (status: string) => status === 'overdue'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-colors',
                filter === f.value
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        {currentUser?.role === 'property_manager' && (
          <button
            onClick={() => navigate('/express/new')}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            快递投件
          </button>
        )}
      </div>

      <div className="space-y-3">
        {filteredExpresses.map((express) => {
          const overdue = isOverdue(express.status)
          return (
            <div
              key={express.id}
              className={cn(
                'card transition-all duration-300 hover:shadow-lg',
                overdue && 'border-red-200 bg-red-50/30'
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center',
                      overdue ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                    )}
                  >
                    <Package className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-base font-semibold text-gray-800">
                        {express.trackingNo}
                      </h3>
                      <StatusBadge status={express.status} />
                    </div>
                    <p className="text-sm text-gray-500 mb-1">
                      快递公司：{express.courierName}
                    </p>
                    <p className="text-sm text-gray-500 mb-1">
                      收件人ID：{express.residentId || '未知'}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>存入时间：{formatDate(express.depositedAt)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Bell className="w-3 h-3" />
                        <span>柜号：{express.lockerCode}</span>
                      </div>
                    </div>
                  </div>
                </div>
                {overdue && (
                  <button
                    onClick={() => handleRemind(express.id)}
                    className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    一键提醒
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {filteredExpresses.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无快递记录</p>
        </div>
      )}
    </div>
  )
}
