import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Wrench,
  UserCheck,
  Package,
  Car,
  HeartHandshake,
  CalendarDays,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: '数据看板', icon: LayoutDashboard },
  { to: '/residents', label: '住户管理', icon: Users },
  { to: '/repair', label: '报修中心', icon: Wrench },
  { to: '/visitor', label: '访客预约', icon: UserCheck },
  { to: '/express', label: '快递代收', icon: Package },
  { to: '/parking', label: '车位共享', icon: Car },
  { to: '/mutual-aid', label: '邻里互助', icon: HeartHandshake },
  { to: '/activities', label: '社区活动', icon: CalendarDays },
]

const pageTitles: Record<string, string> = {
  '/': '数据看板',
  '/residents': '住户管理',
  '/repair': '报修中心',
  '/repair/new': '新增报修',
  '/visitor': '访客预约',
  '/express': '快递代收',
  '/parking': '车位共享',
  '/mutual-aid': '邻里互助',
  '/activities': '社区活动',
}

export default function Layout() {
  const location = useLocation()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const getPageTitle = () => {
    if (pageTitles[location.pathname]) {
      return pageTitles[location.pathname]
    }
    if (location.pathname.startsWith('/repair/') && location.pathname !== '/repair/new') {
      return '报修详情'
    }
    return '智慧社区'
  }

  const currentTitle = getPageTitle()

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col bg-primary text-white transition-all duration-300',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className={cn(
          'flex items-center h-16 px-4 border-b border-white/10',
          sidebarCollapsed ? 'justify-center' : 'gap-3'
        )}>
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-sm shrink-0">
            智
          </div>
          {!sidebarCollapsed && (
            <span className="text-lg font-bold tracking-wide whitespace-nowrap">智慧社区</span>
          )}
        </div>

        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative',
                    sidebarCollapsed && 'justify-center px-0 mx-1',
                    isActive
                      ? 'bg-white/10 border-l-[3px] border-accent'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  )
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="flex items-center justify-center h-12 border-t border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-colors"
        >
          <ChevronLeft
            className={cn(
              'w-5 h-5 transition-transform duration-300',
              sidebarCollapsed && 'rotate-180'
            )}
          />
        </button>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-primary text-white transition-transform duration-300 w-64 md:hidden',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-sm">
              智
            </div>
            <span className="text-lg font-bold tracking-wide">智慧社区</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="text-white/60 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative',
                    isActive
                      ? 'bg-white/10 border-l-[3px] border-accent'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  )
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden text-gray-500 hover:text-gray-700"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">{currentTitle}</h1>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative text-gray-400 hover:text-gray-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                3
              </span>
            </button>

            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-medium">
                管
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-700">张管理员</p>
                <p className="text-xs text-gray-400">社区管理员</p>
              </div>
              <button className="text-gray-400 hover:text-danger transition-colors ml-2" title="退出登录">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
