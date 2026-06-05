import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, Send, ChevronLeft, Droplets, Zap, Key, ArrowUpDown, Wrench, X } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { cn } from '@/lib/utils'
import type { RepairType } from '@/mock/types'

const repairTypes: { value: RepairType; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'plumbing', label: '水管维修', icon: <Droplets className="w-6 h-6" />, color: 'bg-blue-100 text-blue-600 border-blue-300' },
  { value: 'electrical', label: '电路维修', icon: <Zap className="w-6 h-6" />, color: 'bg-yellow-100 text-yellow-600 border-yellow-300' },
  { value: 'door', label: '门锁维修', icon: <Key className="w-6 h-6" />, color: 'bg-purple-100 text-purple-600 border-purple-300' },
  { value: 'elevator', label: '电梯维修', icon: <ArrowUpDown className="w-6 h-6" />, color: 'bg-green-100 text-green-600 border-green-300' },
  { value: 'other', label: '其他报修', icon: <Wrench className="w-6 h-6" />, color: 'bg-gray-100 text-gray-600 border-gray-300' },
]

export default function RepairNew() {
  const navigate = useNavigate()
  const createRepairOrder = useStore(s => s.createRepairOrder)
  const currentUser = useStore(s => s.currentUser)
  const [selectedType, setSelectedType] = useState<RepairType | ''>('')
  const [description, setDescription] = useState('')
  const [images, setImages] = useState<string[]>([])

  const handleImageUpload = () => {
    const newImage = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=repair%20issue%20photo&image_size=square&t=${Date.now()}`
    setImages([...images, newImage])
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!selectedType || !description) {
      alert('请填写完整信息')
      return
    }

    try {
      await createRepairOrder({
        resident_id: currentUser?.id || '',
        type: selectedType,
        description,
        images,
      })
      alert('报修提交成功！')
      navigate('/repair')
    } catch {
      alert('报修提交失败，请重试')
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
        <h3 className="text-lg font-semibold text-gray-800 mb-6">新增报修</h3>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">选择报修类型</label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {repairTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setSelectedType(type.value)}
                  className={cn(
                    'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                    selectedType === type.value
                      ? type.color + ' border-current'
                      : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'
                  )}
                >
                  {type.icon}
                  <span className="text-sm font-medium">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">问题描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="请详细描述您遇到的问题..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none resize-none"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">上传图片（可选）</label>
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, index) => (
                <div key={index} className="relative">
                  <img
                    src={img}
                    alt={`上传图片 ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {images.length < 4 && (
                <button
                  onClick={handleImageUpload}
                  className="h-24 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-1 text-gray-400 hover:border-primary hover:text-primary transition-colors"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-xs">上传图片</span>
                </button>
              )}
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={!selectedType || !description}
            className="w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            提交报修
          </button>
        </div>
      </div>
    </div>
  )
}
