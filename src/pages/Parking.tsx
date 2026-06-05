import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Map, Share2, Receipt, Plus, Clock, X } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import type { ParkingSpot } from '@/mock/types'

const tabs = [
  { id: 'map', label: '车位地图', icon: <Map className="w-4 h-4" /> },
  { id: 'shares', label: '我的共享', icon: <Share2 className="w-4 h-4" /> },
  { id: 'records', label: '租用记录', icon: <Receipt className="w-4 h-4" /> },
] as const

type TabType = typeof tabs[number]['id']

const spotColors: Record<string, string> = {
  available: 'bg-green-500',
  occupied: 'bg-orange-500',
  shared: 'bg-blue-500',
}

export default function Parking() {
  const navigate = useNavigate()
  const { parkingShares, parkingSpots, fetchParkingShares, currentUser } = useStore()
  const [activeTab, setActiveTab] = useState<TabType>('map')
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null)

  useEffect(() => {
    fetchParkingShares()
  }, [])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getSpotNumber = (spotId: string) => {
    return parkingSpots.find((s) => s.id === spotId)?.number || '未知'
  }

  const myShares = parkingShares.filter((s) => s.ownerId === currentUser?.id)
  const myRentals = parkingShares.filter((s) => s.renterId === currentUser?.id)

  const isExpiringSoon = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const hoursLeft = (date.getTime() - now.getTime()) / (1000 * 60 * 60)
    return hoursLeft > 0 && hoursLeft < 24
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md transition-colors',
              activeTab === tab.id
                ? 'bg-white text-primary shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'map' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">车位分布图</h3>

            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-500"></div>
                <span className="text-sm text-gray-600">可使用</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-orange-500"></div>
                <span className="text-sm text-gray-600">已占用</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-500"></div>
                <span className="text-sm text-gray-600">共享中</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {parkingSpots.map((spot) => (
                <button
                  key={spot.id}
                  onClick={() => setSelectedSpot(spot)}
                  className={cn(
                    'relative p-4 rounded-xl border-2 transition-all hover:scale-105',
                    spotColors[spot.status],
                    'text-white border-white/20'
                  )}
                >
                  <Car className="w-6 h-6 mx-auto mb-2 opacity-80" />
                  <p className="text-sm font-medium text-center">{spot.number}</p>
                  <p className="text-xs opacity-80 text-center">B{spot.floor}层</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'shares' && (
        <div className="space-y-4">
          <button
            onClick={() => navigate('/parking/new')}
            className="w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            发布共享
          </button>

          {myShares.length === 0 ? (
            <div className="text-center py-12">
              <Share2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无共享记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myShares.map((share) => (
                <div key={share.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                        <Car className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">车位 {getSpotNumber(share.parkingSpotId)}</p>
                        <p className="text-sm text-gray-500">¥{share.price}/小时</p>
                      </div>
                    </div>
                    <StatusBadge status={share.status} />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(share.availableFrom)}</span>
                    </div>
                    <span>至</span>
                    <span>{formatDate(share.availableTo)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'records' && (
        <div className="space-y-3">
          {myRentals.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无租用记录</p>
            </div>
          ) : (
            myRentals.map((rental) => (
              <div key={rental.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
                      <Car className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">车位 {getSpotNumber(rental.parkingSpotId)}</p>
                      <p className="text-sm text-gray-500">¥{rental.price}/小时</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isExpiringSoon(rental.availableTo) && (
                      <span className="px-2 py-1 bg-red-100 text-red-600 text-xs font-medium rounded-full">
                        续费提醒
                      </span>
                    )}
                    <StatusBadge status={rental.status} />
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(rental.availableFrom)}</span>
                  </div>
                  <span>至</span>
                  <span>{formatDate(rental.availableTo)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {selectedSpot && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">车位详情</h3>
              <button
                onClick={() => setSelectedSpot(null)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', spotColors[selectedSpot.status], 'text-white')}>
                  <Car className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">车位 {selectedSpot.number}</p>
                  <p className="text-sm text-gray-500">地下{Math.abs(selectedSpot.floor)}层</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">状态</p>
                  <StatusBadge status={selectedSpot.status} />
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">所属楼栋</p>
                  <p className="font-medium text-gray-800">
                    {selectedSpot.buildingId === 'b1' ? 'A栋' : selectedSpot.buildingId === 'b2' ? 'B栋' : 'C栋'}
                  </p>
                </div>
              </div>
              {selectedSpot.status === 'shared' && (
                <button className="w-full py-3 bg-accent text-white font-medium rounded-lg hover:bg-accent/90 transition-colors">
                  立即租用
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
