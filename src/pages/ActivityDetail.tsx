import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Users, MapPin, Calendar, Star, QrCode } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { api } from '@/services/api'
import StatusBadge from '@/components/StatusBadge'

function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
}

function transformKeys<T>(obj: any): T {
  if (Array.isArray(obj)) return obj.map((item) => transformKeys<any>(item)) as T
  if (obj !== null && typeof obj === 'object') {
    const result: Record<string, any> = {}
    for (const key of Object.keys(obj)) {
      result[toCamelCase(key)] = transformKeys(obj[key])
    }
    return result as T
  }
  return obj as T
}

export default function ActivityDetail() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { currentUser, registerActivity, cancelRegisterActivity } = useStore()
  const [activity, setActivity] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isSignedUp, setIsSignedUp] = useState(false)
  const [rating, setRating] = useState(0)

  useEffect(() => {
    if (!id) return
    api.getActivity(id)
      .then((data) => {
        setActivity(transformKeys<any>(data))
      })
      .catch(() => {
        setActivity(null)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">加载中...</p>
      </div>
    )
  }

  if (!activity) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">活动不存在</p>
        <button
          onClick={() => navigate('/activities')}
          className="mt-4 text-primary hover:underline"
        >
          返回活动列表
        </button>
      </div>
    )
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getProgress = (current: number, max: number) => {
    return Math.round((current / max) * 100)
  }

  const handleSignup = async () => {
    if (activity.currentParticipants >= activity.maxParticipants) {
      alert('活动名额已满')
      return
    }

    if (isSignedUp) {
      await cancelRegisterActivity(activity.id)
      setIsSignedUp(false)
      alert('已取消报名')
    } else {
      await registerActivity(activity.id)
      setIsSignedUp(true)
      alert('报名成功！')
    }
  }

  const handleCheckin = async () => {
    if (!id) return
    await api.checkinActivity(id)
    alert('签到成功！')
  }

  const handleRating = async () => {
    if (rating === 0) {
      alert('请选择评分')
      return
    }
    if (!id) return
    await api.rateActivity(id, rating, '')
    alert(`感谢您的评价！您给了 ${rating} 星`)
  }

  const participantAvatars = Array.from({ length: Math.min(activity.currentParticipants, 8) })

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/activities')}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>返回活动列表</span>
      </button>

      <div className="card overflow-hidden">
        <div className="relative h-56 -mx-6 -mt-6 mb-6">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 via-pink-500 to-rose-500"></div>
          <div className="absolute inset-0 bg-black/30"></div>
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">{activity.title}</h1>
                <div className="flex items-center gap-3">
                  {activity.organizerName && (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white/90 text-sm">{activity.organizerName}</span>
                    </div>
                  )}
                  <StatusBadge status={activity.status} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">活动时间</span>
              </div>
              <p className="font-medium text-gray-800">{formatDate(activity.startTime)}</p>
              <p className="text-sm text-gray-500">至 {formatDate(activity.endTime)}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">活动地点</span>
              </div>
              <p className="font-medium text-gray-800">{activity.location}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <Users className="w-4 h-4" />
                <span className="text-sm">报名人数</span>
              </div>
              <p className="font-medium text-gray-800">
                {activity.currentParticipants} / {activity.maxParticipants} 人
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">活动介绍</h3>
            <p className="text-gray-600 leading-relaxed">{activity.description}</p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">报名进度</h3>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
                style={{ width: `${getProgress(activity.currentParticipants, activity.maxParticipants)}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-2 text-right">
              还剩 {activity.maxParticipants - activity.currentParticipants} 个名额
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">参与人员</h3>
            <div className="flex flex-wrap gap-2">
              {participantAvatars.map((_, i) => (
                <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-xs font-medium border-2 border-white shadow">
                  参
                </div>
              ))}
              {activity.currentParticipants > 8 && (
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600 border-2 border-white">
                  +{activity.currentParticipants - 8}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            {activity.status === 'upcoming' && (
              <button
                onClick={handleSignup}
                disabled={activity.currentParticipants >= activity.maxParticipants && !isSignedUp}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed"
              >
                {isSignedUp ? '取消报名' : activity.currentParticipants >= activity.maxParticipants ? '名额已满' : '报名参加'}
              </button>
            )}

            {activity.status === 'ongoing' && (
              <button
                onClick={handleCheckin}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all flex items-center justify-center gap-2"
              >
                <QrCode className="w-5 h-5" />
                签到
              </button>
            )}

            {activity.status === 'ended' && (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleRating}
                  disabled={rating === 0}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed"
                >
                  提交评价
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
