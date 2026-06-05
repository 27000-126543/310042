import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Calendar, DollarSign, Send, ChevronLeft } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { cn } from '@/lib/utils'

export default function ParkingNew() {
  const navigate = useNavigate()
  const { createParkingShare, parkingSpots, currentUser } = useStore()
  const [parkingSpotId, setParkingSpotId] = useState('')
  const [availableFrom, setAvailableFrom] = useState('')
  const [availableTo, setAvailableTo] = useState('')
  const [price, setPrice] = useState('')

  const mySpots = parkingSpots.filter((s) => s.ownerId === currentUser?.id || s.status === 'available')

  const handleSubmit = async () => {
    if (!parkingSpotId || !availableFrom || !availableTo || !price) {
      alert('请填写完整信息')
      return
    }

    await createParkingShare({
      owner_id: currentUser?.id || 'res1',
      parking_spot_id: parkingSpotId,
      available_from: new Date(availableFrom).toISOString(),
      available_to: new Date(availableTo).toISOString(),
      price: Number(price),
    })
    alert('共享发布成功！')
    navigate('/parking')
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/parking')}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>返回车位管理</span>
      </button>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">发布车位共享</h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Car className="w-4 h-4 inline mr-2" />
              选择车位
            </label>
            <select
              value={parkingSpotId}
              onChange={(e) => setParkingSpotId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none appearance-none bg-white"
            >
              <option value="">请选择车位</option>
              {mySpots.map((spot) => (
                <option key={spot.id} value={spot.id}>
                  {spot.number} - 地下{Math.abs(spot.floor)}层
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                开始时间
              </label>
              <input
                type="datetime-local"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-2" />
                结束时间
              </label>
              <input
                type="datetime-local"
                value={availableTo}
                onChange={(e) => setAvailableTo(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <DollarSign className="w-4 h-4 inline mr-2" />
              每小时价格（元）
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">¥</span>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="请输入每小时价格"
                min="0"
                step="0.5"
                className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!parkingSpotId || !availableFrom || !availableTo || !price}
            className={cn(
              'w-full py-3 font-medium rounded-lg transition-colors flex items-center justify-center gap-2',
              parkingSpotId && availableFrom && availableTo && price
                ? 'bg-accent text-white hover:bg-accent/90'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            )}
          >
            <Send className="w-5 h-5" />
            发布共享
          </button>
        </div>
      </div>
    </div>
  )
}
