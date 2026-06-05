import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, UserCheck, Clock, QrCode } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import type { VisitorStatus } from '@/mock/types'

const statusFilters: { label: string; value: VisitorStatus | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '待访问', value: 'pending' },
  { label: '已到达', value: 'arrived' },
  { label: '已过期', value: 'expired' },
]

export default function Visitor() {
  const navigate = useNavigate()
  const { visitorAppointments, visitorAppointmentsLoading, fetchVisitorAppointments, currentUser, selectedBuilding } = useStore()
  const [filter, setFilter] = useState<VisitorStatus | 'all'>('all')

  useEffect(() => {
    fetchVisitorAppointments(filter === 'all' ? undefined : { status: filter })
  }, [filter])

  const filteredAppointments = visitorAppointments.filter((a) => {
    const buildingMatch =
      currentUser?.role !== 'property_manager' ||
      selectedBuilding === '' ||
      a.residentId === selectedBuilding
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
        <button
          onClick={() => navigate('/visitor/new')}
          className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          新增预约
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAppointments.map((appointment) => {
          return (
            <div
              key={appointment.id}
              className="card transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <UserCheck className="w-6 h-6" />
                </div>
                <StatusBadge status={appointment.status} />
              </div>

              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-800 mb-1">
                  {appointment.visitorName}
                </h3>
                <p className="text-sm text-gray-500 mb-2">{appointment.purpose}</p>
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  <span>有效期至：{formatDate(appointment.validUntil)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-gray-400" />
                </div>
                <button
                  onClick={() => navigate(`/visitor/qrcode/${appointment.id}`)}
                  className="flex-1 py-2 text-sm font-medium text-accent bg-accent/10 rounded-lg hover:bg-accent/20 transition-colors"
                >
                  查看二维码
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {filteredAppointments.length === 0 && (
        <div className="text-center py-12">
          <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无访客预约</p>
        </div>
      )}
    </div>
  )
}
