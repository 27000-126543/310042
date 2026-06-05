import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { QrCode, Clock, AlertTriangle, ChevronLeft } from 'lucide-react'
import { api } from '@/services/api'
import StatusBadge from '@/components/StatusBadge'

export default function VisitorQrcode() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [appointment, setAppointment] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [qrValid, setQrValid] = useState<any>(null)
  const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 })
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    if (!id) return
    const loadData = async () => {
      try {
        const [visitorData, checkData] = await Promise.all([
          api.getVisitor(id),
          api.checkVisitorQr(id),
        ])
        const toCamel = (str: string) => str.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
        const transform = (obj: any): any => {
          if (Array.isArray(obj)) return obj.map(transform)
          if (obj !== null && typeof obj === 'object') {
            const result: Record<string, any> = {}
            for (const key of Object.keys(obj)) {
              result[toCamel(key)] = transform(obj[key])
            }
            return result
          }
          return obj
        }
        setAppointment(transform(visitorData))
        setQrValid(transform(checkData))
      } catch {
        setAppointment(null)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  useEffect(() => {
    if (!appointment) return

    const updateCountdown = () => {
      const now = new Date().getTime()
      const validUntil = new Date(appointment.validUntil).getTime()
      const diff = validUntil - now

      if (diff <= 0) {
        setIsExpired(true)
        setTimeRemaining({ hours: 0, minutes: 0, seconds: 0 })
        return
      }

      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)

      setTimeRemaining({ hours, minutes, seconds })
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [appointment])

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">加载中...</p>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">预约不存在</p>
        <button
          onClick={() => navigate('/visitor')}
          className="mt-4 text-accent hover:underline"
        >
          返回列表
        </button>
      </div>
    )
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/visitor')}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>返回列表</span>
      </button>

      <div className="card">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">访客通行证</h3>
          <StatusBadge status={appointment.status} />
        </div>

        <div className="flex justify-center mb-6">
          <div className="relative">
            <div
              className={`w-64 h-64 rounded-2xl p-4 relative ${
                isExpired ? 'opacity-50' : ''
              }`}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              <div className="w-full h-full bg-white rounded-xl p-4">
                <div
                  className="w-full h-full grid grid-cols-7 gap-1">
                  {Array.from({ length: 49 }).map((_, i) => (
                    <div
                      key={i}
                      className={`rounded-sm ${
                        Math.random() > 0.5 ? 'bg-gray-800' : 'bg-white'
                      }`}
                      style={{
                        backgroundColor:
                          i < 9 || i % 7 < 3 || (i > 40 && i % 7 > 3)
                            ? '#1f2937'
                            : Math.random() > 0.5
                            ? '#1f2937'
                            : '#ffffff',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {isExpired && (
              <div className="absolute inset-0 bg-gray-900/60 rounded-2xl flex items-center justify-center">
                <span className="text-white text-2xl font-bold">已过期</span>
              </div>
            )}
          </div>
        </div>

        <div className="text-center mb-6">
          <p className="text-xs text-gray-400 font-mono">{appointment.qrCode}</p>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-100">
          <div className="flex justify-between items-center">
            <span className="text-gray-500">访客姓名</span>
            <span className="font-medium text-gray-800">{appointment.visitorName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">访问事由</span>
            <span className="font-medium text-gray-800">{appointment.purpose}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">有效时间</span>
            <span className="font-medium text-gray-800">
              {formatDate(appointment.validUntil)}
            </span>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5 text-accent" />
            <span className="text-sm font-medium text-gray-700">剩余时间</span>
          </div>
          <div className="flex justify-center gap-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-2xl font-bold text-gray-800">
                  {String(timeRemaining.hours).padStart(2, '0')}
                </span>
              </div>
              <span className="text-xs text-gray-500 mt-1">小时</span>
            </div>
            <div className="text-2xl font-bold text-gray-400 self-start mt-4">:</div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-2xl font-bold text-gray-800">
                  {String(timeRemaining.minutes).padStart(2, '0')}
                </span>
              </div>
              <span className="text-xs text-gray-500 mt-1">分钟</span>
            </div>
            <div className="text-2xl font-bold text-gray-400 self-start mt-4">:</div>
            <div className="text-center">
              <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-2xl font-bold text-gray-800">
                  {String(timeRemaining.seconds).padStart(2, '0')}
                </span>
              </div>
              <span className="text-xs text-gray-500 mt-1">秒</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
