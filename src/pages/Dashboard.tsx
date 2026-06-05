import { useEffect, useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import {
  Wrench,
  Users,
  Car,
  Package,
  Download,
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  Loader2,
} from 'lucide-react'
import { useStore } from '@/stores/useStore'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'

const DAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const repairTypeMap: Record<string, string> = {
  plumbing: '水管维修',
  electrical: '电路维修',
  door: '门锁维修',
  elevator: '电梯维修',
  other: '其他维修',
}

export default function Dashboard() {
  const currentUser = useStore((s) => s.currentUser)
  const buildings = useStore((s) => s.buildings)
  const selectedBuilding = useStore((s) => s.selectedBuilding)
  const setSelectedBuilding = useStore((s) => s.setSelectedBuilding)
  const dashboardStats = useStore((s) => s.dashboardStats)
  const dashboardLoading = useStore((s) => s.dashboardLoading)
  const fetchDashboardStats = useStore((s) => s.fetchDashboardStats)

  useEffect(() => {
    fetchDashboardStats(selectedBuilding)
  }, [selectedBuilding])

  const repairRate = dashboardStats ? Math.round(dashboardStats.repairRate * 100) : 0
  const todayVisitors = dashboardStats?.todayVisitors ?? 0
  const parkingUsage = dashboardStats ? Math.round(dashboardStats.parkingUsage * 100) : 0
  const overdueExpresses = dashboardStats?.overdueExpresses ?? 0

  const repairTrendData = useMemo(() => {
    if (!dashboardStats?.repairTrend) return []
    return dashboardStats.repairTrend.map((item: { date: string; count: number }) => ({
      name: DAY_NAMES[new Date(item.date).getDay()],
      count: item.count,
    }))
  }, [dashboardStats])

  const parkingStatusData = useMemo(() => {
    if (!dashboardStats?.parkingDistribution) return []
    const d = dashboardStats.parkingDistribution
    return [
      { name: '已占用', value: d.occupied, color: '#F97316' },
      { name: '共享中', value: d.shared, color: '#06B6D4' },
      { name: '可租用', value: d.available, color: '#22C55E' },
    ]
  }, [dashboardStats])

  const recentRepairs = dashboardStats?.recentRepairs ?? []
  const upcomingActivities = dashboardStats?.upcomingActivities ?? []
  const overdueExpressList = dashboardStats?.overdueExpressList ?? []

  const ProgressCircle = ({ percentage, size = 80 }: { percentage: number; size?: number }) => {
    const strokeWidth = 6
    const radius = (size - strokeWidth) / 2
    const circumference = radius * 2 * Math.PI
    const offset = circumference - (percentage / 100) * circumference

    return (
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#gradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1B2A4A" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  const StatCard = ({
    title,
    value,
    subValue,
    icon: Icon,
    gradient,
    showProgress,
    progressValue,
  }: {
    title: string
    value: string | number
    subValue?: string
    icon: typeof Wrench
    gradient: string
    showProgress?: boolean
    progressValue?: number
  }) => (
    <div className="card group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-800">{value}</p>
          {subValue && <p className="text-xs text-gray-400 mt-1">{subValue}</p>}
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', gradient)}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      {showProgress && progressValue !== undefined && (
        <div className="mt-4 flex items-center gap-3">
          <ProgressCircle percentage={progressValue} size={60} />
          <div>
            <p className="text-2xl font-bold text-gray-800">{progressValue}%</p>
            <p className="text-xs text-gray-400">处理率</p>
          </div>
        </div>
      )}
    </div>
  )

  if (dashboardLoading && !dashboardStats) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">数据概览</h2>
          <p className="text-sm text-gray-500">欢迎回来，{currentUser?.name || '用户'}</p>
        </div>

        <div className="flex items-center gap-3">
          {currentUser?.role === 'property_manager' && (
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={selectedBuilding}
                onChange={(e) => setSelectedBuilding(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none appearance-none bg-white cursor-pointer"
              >
                <option value="">全部楼栋</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-accent text-white text-sm font-medium rounded-lg hover:shadow-lg transition-all">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="报修处理率"
          value={`${Math.round((dashboardStats?.repairRate ?? 0) * 100)}%`}
          subValue="处理率"
          icon={Wrench}
          gradient="bg-gradient-to-br from-blue-500 to-blue-600"
          showProgress
          progressValue={repairRate}
        />
        <StatCard
          title="今日访客流量"
          value={todayVisitors}
          subValue="人次"
          icon={Users}
          gradient="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          title="车位使用率"
          value={`${parkingUsage}%`}
          subValue={
            dashboardStats?.parkingDistribution
              ? `${dashboardStats.parkingDistribution.occupied}/${dashboardStats.parkingDistribution.occupied + dashboardStats.parkingDistribution.shared + dashboardStats.parkingDistribution.available} 个车位`
              : '-'
          }
          icon={Car}
          gradient="bg-gradient-to-br from-orange-500 to-orange-600"
        />
        <StatCard
          title="快递滞留数"
          value={overdueExpresses}
          subValue="件待取"
          icon={Package}
          gradient="bg-gradient-to-br from-red-500 to-red-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">报修趋势</h3>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUp className="w-3 h-3" />
              <span>较上周 +12%</span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={repairTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="url(#lineGradient)"
                  strokeWidth={3}
                  dot={{ fill: '#1B2A4A', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#0EA5E9' }}
                />
                <defs>
                  <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#1B2A4A" />
                    <stop offset="100%" stopColor="#0EA5E9" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">车位状态分布</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={parkingStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {parkingStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">最新报修</h3>
            <span className="text-xs text-gray-400">最近 5 条</span>
          </div>
          <div className="space-y-3">
            {recentRepairs.map((repair: any) => (
              <div
                key={repair.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                  <Wrench className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {repairTypeMap[repair.type] || '维修'}
                    </p>
                    <StatusBadge status={repair.status} type="repair" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                    {repair.description}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(repair.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">社区活动</h3>
            <span className="text-xs text-gray-400">{upcomingActivities.length} 个进行中</span>
          </div>
          <div className="space-y-3">
            {upcomingActivities.map((activity: any) => (
              <div
                key={activity.id}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {activity.title}
                    </p>
                    <StatusBadge status={activity.status} type="activity" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                    {activity.location}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <p className="text-xs text-gray-400">
                      {new Date(activity.startTime).toLocaleDateString('zh-CN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                      <span>报名进度</span>
                      <span>{activity.currentParticipants}/{activity.maxParticipants}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full transition-all"
                        style={{
                          width: `${(activity.currentParticipants / activity.maxParticipants) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">快递滞留提醒</h3>
            {overdueExpressList.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-red-600">
                <AlertTriangle className="w-3 h-3" />
                {overdueExpressList.length} 件滞留
              </span>
            )}
          </div>
          {overdueExpressList.length > 0 ? (
            <div className="space-y-3">
              {overdueExpressList.map((express: any) => (
                <div
                  key={express.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-red-50/50 border border-red-100"
                >
                  <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {express.courierName}
                      </p>
                      <StatusBadge status={express.status} type="express" />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      柜号：{express.lockerCode}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      存放时间：{new Date(express.depositedAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-400 mb-3" />
              <p className="text-sm text-gray-500">暂无滞留快递</p>
              <p className="text-xs text-gray-400 mt-1">所有快递已及时取件</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
