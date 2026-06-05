import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { HeartHandshake, MapPin, Award, Plus, Filter, Clock } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { api } from '@/services/api'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import type { MutualAidStatus } from '@/mock/types'

const tabs = [
  { id: 'hall', label: '需求大厅' },
  { id: 'published', label: '我的发布' },
  { id: 'accepted', label: '我的接单' },
] as const

type TabType = typeof tabs[number]['id']

const filters = [
  { value: 'distance', label: '按距离' },
  { value: 'points', label: '按积分' },
  { value: 'latest', label: '最新发布' },
]

export default function MutualAid() {
  const navigate = useNavigate()
  const { mutualAidRequests, mutualAidLoading, fetchMutualAidRequests, acceptMutualAidRequest, currentUser } = useStore()
  const [activeTab, setActiveTab] = useState<TabType>('hall')
  const [sortBy, setSortBy] = useState('latest')
  const [recommendations, setRecommendations] = useState<Record<string, any[]>>({})

  useEffect(() => {
    fetchMutualAidRequests()
  }, [])

  const handleShowRecommend = async (id: string) => {
    if (recommendations[id]) return
    try {
      const data = await api.getMutualAidRecommend(id)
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
      setRecommendations((prev) => ({ ...prev, [id]: transform(data) }))
    } catch {}
  }

  const getPublisherName = (publisherId: string) => {
    return '社区居民'
  }

  const acceptRequest = async (id: string) => {
    await acceptMutualAidRequest(id, currentUser?.id || 'res1')
    alert('接单成功！')
  }

  const getFilteredRequests = () => {
    let requests = [...mutualAidRequests]

    if (activeTab === 'published') {
      requests = requests.filter((r) => r.publisherId === currentUser?.id)
    } else if (activeTab === 'accepted') {
      requests = requests.filter((r) => r.acceptorId === currentUser?.id)
    } else {
      requests = requests.filter((r) => r.status === 'open')
    }

    if (sortBy === 'distance') {
      requests.sort((a, b) => a.distance - b.distance)
    } else if (sortBy === 'points') {
      requests.sort((a, b) => b.points - a.points)
    }

    return requests
  }

  const requests = getFilteredRequests()

  return (
    <div className="space-y-6">
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 px-4 py-2.5 text-sm font-medium rounded-md transition-colors',
              activeTab === tab.id
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'hall' && (
        <div className="flex gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setSortBy(filter.value)}
              className={cn(
                'flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors',
                sortBy === filter.value
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              <Filter className="w-3.5 h-3.5" />
              {filter.label}
            </button>
          ))}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="text-center py-12">
          <HeartHandshake className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            {activeTab === 'published' ? '暂无发布的需求' : activeTab === 'accepted' ? '暂无接单记录' : '暂无可用需求'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requests.map((request) => (
            <div
              key={request.id}
              className="card transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-rose-500 rounded-lg flex items-center justify-center">
                    <HeartHandshake className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 line-clamp-1">{request.title}</p>
                    <p className="text-xs text-gray-500">{getPublisherName(request.publisherId)}</p>
                  </div>
                </div>
                <StatusBadge status={request.status} />
              </div>

              <p className="text-sm text-gray-600 line-clamp-2 mb-4">{request.description}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                  <Award className="w-3 h-3" />
                  {request.points} 积分
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  <MapPin className="w-3 h-3" />
                  {request.distance}km
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                  <Clock className="w-3 h-3" />
                  {request.location}
                </span>
              </div>

              {activeTab === 'hall' && request.status === 'open' && (
                <div className="space-y-2">
                  <button
                    onClick={() => acceptRequest(request.id)}
                    className="w-full py-2 bg-accent text-white text-sm font-medium rounded-lg hover:bg-accent/90 transition-colors"
                  >
                    立即接单
                  </button>
                  <button
                    onClick={() => handleShowRecommend(request.id)}
                    className="w-full py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    查看推荐邻居
                  </button>
                  {recommendations[request.id] && (
                    <div className="p-2 bg-gray-50 rounded-lg text-xs text-gray-600">
                      {recommendations[request.id].map((rec: any, idx: number) => (
                        <div key={idx} className="flex justify-between py-1">
                          <span>{rec.name || rec.residentName || `邻居${idx + 1}`}</span>
                          <span>距离{rec.distance}km | 匹配度{rec.score}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(activeTab === 'published' || activeTab === 'accepted') && (
                <div className="text-xs text-gray-400">
                  {request.status === 'accepted' && <p>接单人：社区居民</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => navigate('/mutual-aid/new')}
        className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-full shadow-lg flex items-center justify-center hover:from-pink-600 hover:to-rose-600 transition-all hover:scale-110 z-50"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  )
}
