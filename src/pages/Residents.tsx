import { useState, useEffect } from 'react'
import { Home, CreditCard, CheckCircle, Building2, Users, Square, Calculator } from 'lucide-react'
import { useStore } from '@/stores/useStore'
import { api } from '@/services/api'
import { cn } from '@/lib/utils'

const roleLabels: Record<string, string> = {
  resident: '普通住户',
  building_leader: '楼栋长',
  property_manager: '物业管理员',
}

const roleColors: Record<string, string> = {
  resident: 'bg-blue-100 text-blue-800',
  building_leader: 'bg-purple-100 text-purple-800',
  property_manager: 'bg-accent/10 text-accent',
}

export default function Residents() {
  const currentUser = useStore(s => s.currentUser)
  const buildings = useStore(s => s.buildings)
  const rooms = useStore(s => s.rooms)
  const propertyFeePlans = useStore(s => s.propertyFeePlans)
  const calculatePropertyFee = useStore(s => s.calculatePropertyFee)
  const [activeTab, setActiveTab] = useState<'bind' | 'fee'>('bind')
  const [selectedBuilding, setSelectedBuilding] = useState('')
  const [selectedUnit, setSelectedUnit] = useState('')
  const [selectedRoom, setSelectedRoom] = useState('')
  const [area, setArea] = useState('')
  const [residentCount, setResidentCount] = useState('')

  const buildingRooms = rooms.filter((r) => r.buildingId === selectedBuilding)
  const unitRooms = buildingRooms.filter((r) => r.unitId === selectedUnit)
  const selectedRoomData = unitRooms.find((r) => r.id === selectedRoom)

  const units = Array.from(new Set(buildingRooms.map((r) => r.unitId)))

  useEffect(() => {
    if (selectedRoomData) {
      setArea(String(selectedRoomData.area))
      setResidentCount(String(selectedRoomData.residentCount))
    }
  }, [selectedRoomData])

  const handleBind = async () => {
    if (selectedRoom && currentUser) {
      try {
        await api.bindRoom({
          resident_id: currentUser.id,
          building_id: selectedBuilding,
          unit_id: selectedUnit,
          room_id: selectedRoom,
        })
        alert('房屋绑定成功！')
      } catch {
        alert('绑定失败，请重试')
      }
    }
  }

  const handleCalculateFee = () => {
    const areaNum = parseFloat(area)
    const countNum = parseInt(residentCount)
    if (!isNaN(areaNum) && !isNaN(countNum) && areaNum > 0 && countNum > 0) {
      calculatePropertyFee(areaNum, countNum)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('bind')}
          className={cn(
            'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px',
            activeTab === 'bind'
              ? 'text-primary border-primary'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          )}
        >
          <Home className="w-4 h-4" />
          房屋绑定
        </button>
        <button
          onClick={() => setActiveTab('fee')}
          className={cn(
            'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px',
            activeTab === 'fee'
              ? 'text-primary border-primary'
              : 'text-gray-500 border-transparent hover:text-gray-700'
          )}
        >
          <CreditCard className="w-4 h-4" />
          物业费方案
        </button>
      </div>

      {activeTab === 'bind' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {currentUser && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">当前住户信息</h3>
              <div className="flex items-start gap-4">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-lg font-medium text-gray-800">{currentUser.name}</h4>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full', roleColors[currentUser.role])}>
                      {roleLabels[currentUser.role]}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm">{currentUser.phone}</p>
                  <p className="text-gray-400 text-sm mt-1">积分：{currentUser.points}</p>
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">选择房屋</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择楼栋</label>
                <select
                  value={selectedBuilding}
                  onChange={(e) => {
                    setSelectedBuilding(e.target.value)
                    setSelectedUnit('')
                    setSelectedRoom('')
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                >
                  <option value="">请选择楼栋</option>
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择单元</label>
                <select
                  value={selectedUnit}
                  onChange={(e) => {
                    setSelectedUnit(e.target.value)
                    setSelectedRoom('')
                  }}
                  disabled={!selectedBuilding}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none disabled:bg-gray-100"
                >
                  <option value="">请选择单元</option>
                  {units.map((u) => (
                    <option key={u} value={u}>
                      {u.replace('u', '')}单元
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">选择房间</label>
                <select
                  value={selectedRoom}
                  onChange={(e) => setSelectedRoom(e.target.value)}
                  disabled={!selectedUnit}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none disabled:bg-gray-100"
                >
                  <option value="">请选择房间</option>
                  {unitRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.number}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {selectedRoomData && (
            <div className="card lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">房间详情</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Square className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">房间面积</p>
                    <p className="text-xl font-semibold text-gray-800">{selectedRoomData.area} m²</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">居住人数</p>
                    <p className="text-xl font-semibold text-gray-800">{selectedRoomData.residentCount} 人</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">房间编号</p>
                    <p className="text-xl font-semibold text-gray-800">{selectedRoomData.number}</p>
                  </div>
                </div>
              </div>
              <button
                onClick={handleBind}
                disabled={!currentUser}
                className="mt-6 w-full py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-5 h-5" />
                确认绑定
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'fee' && (
        <div>
          <div className="card mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">计算物业费</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">房屋面积 (m²)</label>
                <input
                  type="number"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="请输入面积"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">居住人数</label>
                <input
                  type="number"
                  value={residentCount}
                  onChange={(e) => setResidentCount(e.target.value)}
                  placeholder="请输入人数"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                />
              </div>
              <button
                onClick={handleCalculateFee}
                className="py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                计算
              </button>
            </div>
          </div>

          {propertyFeePlans.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {propertyFeePlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={cn(
                      'card relative transition-all duration-300 hover:shadow-lg hover:-translate-y-1',
                      plan.recommended && 'border-2 border-accent'
                    )}
                  >
                    {plan.recommended && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-accent text-white text-xs font-medium rounded-full">
                        推荐
                      </div>
                    )}
                    <div className="text-center pt-2">
                      <h3 className="text-lg font-semibold text-gray-800">{plan.name}</h3>
                      <div className="mt-4 mb-4">
                        <span className="text-4xl font-bold text-primary">¥{plan.pricePerSqm}</span>
                        <span className="text-gray-500 text-sm">/m²/月</span>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed mb-6">{plan.description}</p>
                      <div className="p-3 bg-gray-50 rounded-lg mb-4">
                        <p className="text-xs text-gray-500 mb-1">预估月缴</p>
                        <p className="text-lg font-semibold text-gray-800">
                          ¥{plan.monthlyTotal.toFixed(2)}
                        </p>
                      </div>
                      <button
                        className={cn(
                          'w-full py-2.5 rounded-lg font-medium transition-colors',
                          plan.recommended
                            ? 'bg-accent text-white hover:bg-accent/90'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        )}
                      >
                        立即缴费
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card mt-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">方案对比</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-500">服务项目</th>
                        {propertyFeePlans.map((plan) => (
                          <th
                            key={plan.id}
                            className={cn(
                              'text-center py-3 px-4 font-medium',
                              plan.recommended ? 'text-accent' : 'text-gray-700'
                            )}
                          >
                            {plan.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-700">公共区域保洁</td>
                        {propertyFeePlans.map((plan) => (
                          <td key={plan.id} className="text-center py-3 px-4">
                            <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-700">安保巡逻</td>
                        {propertyFeePlans.map((plan) => (
                          <td key={plan.id} className="text-center py-3 px-4">
                            <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-700">24小时安保</td>
                        {propertyFeePlans.map((plan, i) => (
                          <td key={plan.id} className="text-center py-3 px-4">
                            {i > 0 ? (
                              <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-700">电梯维保</td>
                        {propertyFeePlans.map((plan, i) => (
                          <td key={plan.id} className="text-center py-3 px-4">
                            {i > 0 ? (
                              <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="py-3 px-4 text-gray-700">专属管家</td>
                        {propertyFeePlans.map((plan, i) => (
                          <td key={plan.id} className="text-center py-3 px-4">
                            {i === propertyFeePlans.length - 1 ? (
                              <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-3 px-4 text-gray-700">入户维修服务</td>
                        {propertyFeePlans.map((plan, i) => (
                          <td key={plan.id} className="text-center py-3 px-4">
                            {i === propertyFeePlans.length - 1 ? (
                              <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {propertyFeePlans.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">请输入面积和人数后点击计算查看物业费方案</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
