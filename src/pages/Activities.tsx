import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, CalendarDays, Users, MapPin, Clock } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import type { ActivityStatus } from '@/mock/types'

const statusFilters: { label: string; value: ActivityStatus | 'all' }[] = [
  { label: '全部', value: 'all' },
  { label: '即将开始', value: 'upcoming' },
  { label: '进行中', value: 'ongoing' },
  { label: '已结束', value: 'ended' },
]

export default function Activities() {
  const navigate = useNavigate()
  const { activities, activitiesLoading, fetchActivities, registerActivity, currentUser } = useStore()
  const [filter, setFilter] = useState<ActivityStatus | 'all'>('all')

  useEffect(() => {
    fetchActivities(filter === 'all' ? undefined : filter)
  }, [filter])

  const filteredActivities = activities

  const canCreateActivity = currentUser?.role === 'building_leader' || currentUser?.role === 'property_manager'

  const getOrganizerName = (organizerId: string) => {
    return '社区管理员'
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getProgress = (current: number, max: number) => {
    return Math.round((current / max) * 100)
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

        {canCreateActivity && (
          <button
            onClick={() => {}}
            className="flex items-center gap-2 px-4 py-2 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            创建活动
          </button>
        )}
      </div>

      {filteredActivities.length === 0 ? (
        <div className="text-center py-12">
          <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无活动</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActivities.map((activity) => (
            <div
              key={activity.id}
              onClick={() => navigate(`/activities/${activity.id}`)}
              className="card cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden"
            >
              <div className="relative h-40 -mx-6 -mt-6 mb-4 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500"></div>
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="absolute bottom-4 left-6 right-6">
                  <p className="text-white font-medium line-clamp-1">{activity.title}</p>
                  <p className="text-white/70 text-sm">
                    {getOrganizerName(activity.organizerId)} 组织
                  </p>
                </div>
                <div className="absolute top-4 right-4">
                  <StatusBadge status={activity.status} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <CalendarDays className="w-4 h-4 text-gray-400" />
                  <span>{formatDate(activity.startTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="line-clamp-1">{activity.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Users className="w-4 h-4 text-gray-400" />
                  <span>{activity.currentParticipants}/{activity.maxParticipants} 人</span>
                </div>

                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>报名进度</span>
                    <span>{getProgress(activity.currentParticipants, activity.maxParticipants)}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                      style={{ width: `${getProgress(activity.currentParticipants, activity.maxParticipants)}%` }}
                    ></div>
                  </div>
                </div>

                {activity.status === 'upcoming' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      registerActivity(activity.id)
                    }}
                    className="w-full py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
                  >
                    立即报名
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
