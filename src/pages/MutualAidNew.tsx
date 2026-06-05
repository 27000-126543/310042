import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Type, AlignLeft, MapPin, Coins, Send, ChevronLeft } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { cn } from '@/lib/utils'

export default function MutualAidNew() {
  const navigate = useNavigate()
  const { createMutualAidRequest, currentUser } = useStore()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [points, setPoints] = useState('')

  const handleSubmit = async () => {
    if (!title || !description || !location || !points) {
      alert('请填写完整信息')
      return
    }

    await createMutualAidRequest({
      publisher_id: currentUser?.id || 'res1',
      title,
      description,
      location,
      points: Number(points),
      lat: 0,
      lng: 0,
    })
    alert('需求发布成功！')
    navigate('/mutual-aid')
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/mutual-aid')}
        className="flex items-center gap-1 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>返回互助大厅</span>
      </button>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">发布互助需求</h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Type className="w-4 h-4 inline mr-2" />
              需求标题
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请简要描述您的需求"
              maxLength={50}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{title.length}/50</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <AlignLeft className="w-4 h-4 inline mr-2" />
              详细描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="请详细描述您需要帮助的内容..."
              rows={4}
              maxLength={500}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none resize-none"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{description.length}/500</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              具体位置
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="例如：A栋1单元302"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Coins className="w-4 h-4 inline mr-2" />
              悬赏积分
            </label>
            <div className="relative">
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="请输入悬赏积分"
                min="1"
                max={currentUser?.points || 1000}
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">积分</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              当前可用积分：{currentUser?.points || 0}
            </p>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!title || !description || !location || !points}
            className={cn(
              'w-full py-3 font-medium rounded-lg transition-colors flex items-center justify-center gap-2',
              title && description && location && points
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white hover:from-pink-600 hover:to-rose-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            )}
          >
            <Send className="w-5 h-5" />
            发布需求
          </button>
        </div>
      </div>
    </div>
  )
}
