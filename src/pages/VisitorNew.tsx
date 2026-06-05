import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Phone, FileText, Calendar, Send, ChevronLeft } from 'lucide-react'
import { useStore } from '@/stores/useStore'

export default function VisitorNew() {
  const navigate = useNavigate()
  const { createVisitorAppointment, currentUser } = useStore()
  const [visitorName, setVisitorName] = useState('')
  const [visitorPhone, setVisitorPhone] = useState('')
  const [purpose, setPurpose] = useState('')
  const [validUntil, setValidUntil] = useState('')

  const handleSubmit = async () => {
    if (!visitorName || !visitorPhone || !purpose || !validUntil) {
      alert('请填写完整信息')
      return
    }

    await createVisitorAppointment({
      resident_id: currentUser?.id || 'res1',
      visitor_name: visitorName,
      visitor_phone: visitorPhone,
      purpose,
      valid_until: new Date(validUntil).toISOString(),
    })
    alert('访客预约创建成功！')
    navigate('/visitor')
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
        <h3 className="text-lg font-semibold text-gray-800 mb-6">新增访客预约</h3>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <User className="w-4 h-4" />
                访客姓名
              </span>
            </label>
            <input
              type="text"
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="请输入访客姓名"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                访客电话
              </span>
            </label>
            <input
              type="tel"
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              placeholder="请输入访客电话号码"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                访问事由
              </span>
            </label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="请输入访问事由，如：家庭聚会、探亲等"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                有效时间
              </span>
            </label>
            <input
              type="datetime-local"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={!visitorName || !visitorPhone || !purpose || !validUntil}
            className="w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            提交预约
          </button>
        </div>
      </div>
    </div>
  )
}
