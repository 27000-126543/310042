import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MapPin, Star, Clock, ChevronLeft, Check, User, Loader2 } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { api } from '@/services/api'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'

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

const timelineSteps = [
  { key: 'pending', label: '提交报修', icon: Clock },
  { key: 'assigned', label: '已派单', icon: User },
  { key: 'in_progress', label: '维修中', icon: Star },
  { key: 'completed', label: '已完成', icon: Check },
]

export default function RepairDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const rateRepairOrder = useStore(s => s.rateRepairOrder)
  const completeRepairOrder = useStore(s => s.completeRepairOrder)

  const [order, setOrder] = useState<any>(null)
  const [worker, setWorker] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [ratingComment, setRatingComment] = useState('')

  useEffect(() => {
    if (id) {
      setLoading(true)
      api.getRepair(id)
        .then((data) => {
          const transformed = transformKeys<any>(data)
          setOrder(transformed)
          setWorker(transformed.worker || null)
          setLoading(false)
        })
        .catch(() => {
          setLoading(false)
        })
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">找不到该报修记录</p>
        <button
          onClick={() => navigate('/repair')}
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg"
        >
          返回列表
        </button>
      </div>
    )
  }

  const getStepStatus = (stepKey: string) => {
    const statusOrder = ['pending', 'assigned', 'in_progress', 'completed']
    const currentIndex = statusOrder.indexOf(order.status)
    const stepIndex = statusOrder.indexOf(stepKey)

    if (stepIndex < currentIndex) return 'done'
    if (stepIndex === currentIndex) return 'active'
    return 'pending'
  }

  const handleSubmitRating = async () => {
    if (rating > 0 && id) {
      try {
        await rateRepairOrder(id, rating, ratingComment)
        alert('评价提交成功！')
        const data = await api.getRepair(id)
        const transformed = transformKeys<any>(data)
        setOrder(transformed)
        setWorker(transformed.worker || null)
      } catch {
        alert('评价提交失败，请重试')
      }
    }
  }

  const handleComplete = async () => {
    if (id) {
      try {
        await completeRepairOrder(id)
        alert('维修已确认完成！')
        const data = await api.getRepair(id)
        const transformed = transformKeys<any>(data)
        setOrder(transformed)
        setWorker(transformed.worker || null)
      } catch {
        alert('操作失败，请重试')
      }
    }
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/repair')}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>返回列表</span>
      </button>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">处理进度</h3>
        <div className="flex items-start justify-between relative">
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
          {timelineSteps.map((step) => {
            const StepIcon = step.icon
            const status = getStepStatus(step.key)
            return (
              <div key={step.key} className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
                    status === 'done' && 'bg-green-500 text-white',
                    status === 'active' && 'bg-accent text-white',
                    status === 'pending' && 'bg-gray-200 text-gray-400'
                  )}
                >
                  <StepIcon className="w-5 h-5" />
                </div>
                <span
                  className={cn(
                    'mt-2 text-xs font-medium text-center',
                    status === 'done' && 'text-green-600',
                    status === 'active' && 'text-accent',
                    status === 'pending' && 'text-gray-400'
                  )}
                >
                  {step.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {worker && order.status !== 'pending' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">维修人员</h3>
          <div className="flex items-center gap-4">
            <img
              src={worker.avatar}
              alt={worker.name}
              className="w-16 h-16 rounded-full object-cover"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-gray-800">{worker.name}</h4>
                <StatusBadge status="confirmed">{worker.specialty}</StatusBadge>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span>{worker.rating}</span>
                </div>
                <div>完成 {worker.completedJobs} 单</div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">联系电话</p>
              <p className="font-medium text-gray-800">{worker.phone}</p>
            </div>
          </div>
        </div>
      )}

      {worker && order.status !== 'completed' && order.status !== 'pending' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">实时位置</h3>
          <div className="relative h-48 bg-gradient-to-br from-blue-100 via-green-100 to-yellow-100 rounded-xl overflow-hidden">
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-4 left-4 w-8 h-8 bg-gray-300 rounded" />
              <div className="absolute top-4 right-8 w-12 h-8 bg-gray-300 rounded" />
              <div className="absolute bottom-8 left-8 w-10 h-10 bg-gray-300 rounded" />
              <div className="absolute bottom-4 right-4 w-6 h-6 bg-gray-300 rounded" />
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg" />
              <MapPin className="w-6 h-6 text-red-500 -mt-1 -ml-1" />
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-600 whitespace-nowrap">
                目的地
              </span>
            </div>

            <div className="absolute top-1/3 left-1/3">
              <div className="relative">
                <div className="absolute w-8 h-8 bg-accent/30 rounded-full animate-ping" />
                <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center relative z-10">
                  <User className="w-4 h-4 text-white" />
                </div>
              </div>
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-600 whitespace-nowrap">
                维修人员
              </span>
            </div>

            <div className="absolute bottom-4 right-4 bg-white px-3 py-1.5 rounded-lg shadow">
              <span className="text-sm font-medium text-gray-700">距离约 500m</span>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">问题描述</h3>
        <p className="text-gray-600 mb-4">{order.description}</p>
        {order.images && order.images.length > 0 && (
          <div className="grid grid-cols-4 gap-3">
            {order.images.map((img: string, index: number) => (
              <img
                key={index}
                src={img}
                alt={`问题图片 ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg"
              />
            ))}
          </div>
        )}
      </div>

      {order.status === 'in_progress' && (
        <button
          onClick={handleComplete}
          className="w-full py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
        >
          <Check className="w-5 h-5" />
          确认维修完成
        </button>
      )}

      {order.status === 'completed' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">服务评价</h3>
          {order.rating > 0 ? (
            <div>
              <div className="flex items-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      'w-5 h-5',
                      star <= order.rating
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-gray-300'
                    )}
                  />
                ))}
              </div>
              {order.ratingComment && (
                <p className="text-gray-600">{order.ratingComment}</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">点击评分</p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={cn(
                          'w-8 h-8',
                          star <= rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">评价内容</p>
                <textarea
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                  placeholder="请输入您的评价..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none resize-none"
                  rows={3}
                />
              </div>
              <button
                onClick={handleSubmitRating}
                disabled={rating === 0}
                className="w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                提交评价
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
