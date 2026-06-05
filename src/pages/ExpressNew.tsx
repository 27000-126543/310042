import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Truck, Phone, Hash, Send, ChevronLeft } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { api } from '@/services/api'
import { cn } from '@/lib/utils'

interface ResidentInfo {
  id: string
  name: string
  roomId: string
}

export default function ExpressNew() {
  const navigate = useNavigate()
  const { createExpress, currentUser, rooms } = useStore()
  const [residents, setResidents] = useState<ResidentInfo[]>([])
  const [residentId, setResidentId] = useState('')
  const [courierName, setCourierName] = useState('')
  const [courierPhone, setCourierPhone] = useState('')
  const [trackingNo, setTrackingNo] = useState('')
  const [lockerCode, setLockerCode] = useState('')

  useEffect(() => {
    api.getResidents().then((data) => {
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
      setResidents(transform(data))
    })
  }, [])

  const getRoomNumber = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId)
    return room?.number || ''
  }

  const handleSubmit = async () => {
    if (!residentId || !courierName || !courierPhone || !trackingNo || !lockerCode) {
      alert('请填写完整信息')
      return
    }

    await createExpress({
      resident_id: residentId,
      courier_name: courierName,
      courier_phone: courierPhone,
      tracking_no: trackingNo,
      locker_code: lockerCode,
    })
    alert('快递投件成功！')
    navigate('/express')
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/express')}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>返回列表</span>
      </button>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">快递投件</h3>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                选择收件人
              </span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 border border-gray-200 rounded-lg">
              {residents.map((resident) => (
                <button
                  key={resident.id}
                  onClick={() => setResidentId(resident.id)}
                  className={cn(
                    'p-3 text-left rounded-lg border-2 transition-all',
                    residentId === resident.id
                      ? 'border-accent bg-accent/5'
                      : 'border-transparent bg-gray-50 hover:bg-gray-100'
                  )}
                >
                  <p className="text-sm font-medium text-gray-800">{resident.name}</p>
                  <p className="text-xs text-gray-500">{getRoomNumber(resident.id)}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Truck className="w-4 h-4" />
                快递公司
              </span>
            </label>
            <input
              type="text"
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              placeholder="请输入快递公司名称，如：顺丰速运"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                快递员电话
              </span>
            </label>
            <input
              type="tel"
              value={courierPhone}
              onChange={(e) => setCourierPhone(e.target.value)}
              placeholder="请输入快递员电话号码"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Hash className="w-4 h-4" />
                快递单号
              </span>
            </label>
            <input
              type="text"
              value={trackingNo}
              onChange={(e) => setTrackingNo(e.target.value)}
              placeholder="请输入快递单号"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Hash className="w-4 h-4" />
                柜号
              </span>
            </label>
            <input
              type="text"
              value={lockerCode}
              onChange={(e) => setLockerCode(e.target.value)}
              placeholder="请输入快递柜编号，如：A-12"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!residentId || !courierName || !courierPhone || !trackingNo || !lockerCode}
            className="w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            确认投件
          </button>
        </div>
      </div>
    </div>
  )
}
