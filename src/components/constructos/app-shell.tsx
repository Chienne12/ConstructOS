'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useTheme } from 'next-themes'
import {
  LayoutDashboard,
  KanbanSquare,
  FolderKanban,
  FileText,
  Wallet,
  Calculator,
  Receipt,
  Users,
  Bell,
  Search,
  PanelLeftClose,
  PanelLeft,
  Plus,
  Settings,
  HelpCircle,
  Sun,
  Moon,
  Building2,
  CloudSun,
  Volume2,
  Clock,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from './ui-bits'
import { CreateDropdown } from './create-dropdown'

export type ViewKey =
  | 'dashboard'
  | 'tasks'
  | 'projects'
  | 'documents'
  | 'payments'
  | 'costing'
  | 'receivables'
  | 'team'
  | 'notifications'

interface NavItem {
  key: ViewKey
  label: string
  icon: typeof LayoutDashboard
  badge?: number
  group: 'workspace' | 'finance' | 'admin'
}

interface AppShellProps {
  current: ViewKey
  onNavigate: (v: ViewKey) => void
  unreadNotifications: number
  currentUser: { initials: string; color: string; name: string; roleLabel: string }
  onOpenNotifications: () => void
  onSwitchUser: () => void
  onSwitchRole: () => void
  children: React.ReactNode
}

const NAV: NavItem[] = [
  { key: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard, group: 'workspace' },
  { key: 'tasks', label: 'Công việc', icon: KanbanSquare, group: 'workspace', badge: 4 },
  { key: 'projects', label: 'Dự án & Tiến độ', icon: FolderKanban, group: 'workspace' },
  { key: 'documents', label: 'Tài liệu', icon: FileText, group: 'workspace' },
  { key: 'payments', label: 'Thanh toán & Nghiệm thu', icon: Wallet, group: 'finance' },
  { key: 'costing', label: 'Chi phí dự án', icon: Calculator, group: 'finance' },
  { key: 'receivables', label: 'Công nợ & Hóa đơn', icon: Receipt, group: 'finance' },
  { key: 'team', label: 'Quản lý Người dùng', icon: Users, group: 'admin' },
]

const GROUP_LABELS: Record<NavItem['group'], string> = {
  workspace: 'Không gian làm việc',
  finance: 'Tài chính',
  admin: 'Quản trị',
}

export function AppShell({
  current,
  onNavigate,
  unreadNotifications,
  currentUser,
  onOpenNotifications,
  onSwitchUser,
  onSwitchRole,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const { theme, setTheme } = useTheme()
  const currentTheme = theme || 'light'

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* ===================================================== */}
      {/* SIDEBAR — Notion-style collapsible                     */}
      {/* ===================================================== */}
      <aside
        className={cn(
          'flex flex-col border-r border-emerald-800/30 bg-gradient-to-b from-[#064e3b] via-[#022c22] to-[#011c16] text-white transition-[width] duration-200 ease-out',
          collapsed ? 'w-[64px]' : 'w-[280px]',
        )}
      >
        {/* Brand */}
        <div className={cn(
          "h-14 flex items-center border-b border-white/10",
          collapsed ? "justify-center px-1" : "px-3 gap-2.5"
        )}>
          {!collapsed && (
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-emerald-950 flex items-center justify-center flex-shrink-0 font-bold shadow-md shadow-black/10">
              <Building2 className="w-5 h-5" />
            </div>
          )}
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-base font-bold text-white tracking-wide truncate">ConstructOS</div>
            </div>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className={cn(
              "rounded hover:bg-white/10 text-emerald-100/70 hover:text-white flex items-center justify-center flex-shrink-0 transition-colors",
              collapsed ? "w-10 h-10" : "ml-auto w-8 h-8"
            )}
            title={collapsed ? 'Mở rộng' : 'Thu gọn'}
          >
            {collapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-[18px] h-[18px]" />}
          </button>
        </div>

        {/* Search */}
        {!collapsed && (
          <div className="px-3 pt-3">
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-emerald-200/60 hover:text-white text-sm transition-colors">
              <Search className="w-[18px] h-[18px]" />
              <span>Tìm kiếm…</span>
              <kbd className="ml-auto text-xs px-1.5 py-0.5 rounded border border-white/15 bg-white/5 text-emerald-200/70">⌘K</kbd>
            </button>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 pt-4 pb-2 space-y-4">
          {(['workspace', 'finance', 'admin'] as const).map((group) => (
            <div key={group}>
              {!collapsed && (
                <div className="px-3 mb-1.5 text-xs uppercase tracking-wider text-emerald-300/40 font-semibold">
                  {GROUP_LABELS[group]}
                </div>
              )}
              <div className="space-y-1">
                {NAV.filter((n) => n.group === group).map((item) => {
                  const Icon = item.icon
                  const active = current === item.key
                  return (
                    <button
                      key={item.key}
                      onClick={() => onNavigate(item.key)}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all group duration-150',
                        active
                          ? 'bg-white/10 text-white font-medium shadow-sm ring-1 ring-white/10'
                          : 'text-emerald-100/75 hover:bg-white/5 hover:text-white',
                        collapsed && 'justify-center',
                      )}
                    >
                      <Icon className={cn('w-[18px] h-[18px] flex-shrink-0 transition-colors', active ? 'text-amber-400' : 'text-emerald-300/70 group-hover:text-white')} />
                      {!collapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
                      {!collapsed && item.badge && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400 text-emerald-950 font-bold tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-3 space-y-1">
          {!collapsed && (
            <>
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-sm text-emerald-100/75 hover:text-white transition-colors">
                <Settings className="w-[18px] h-[18px] text-emerald-300/70" /> Cài đặt
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 text-sm text-emerald-100/75 hover:text-white transition-colors">
                <HelpCircle className="w-[18px] h-[18px] text-emerald-300/70" /> Trợ giúp & Phím tắt
              </button>
            </>
          )}
        </div>

        {/* User */}
        <div className="border-t border-white/10 p-3">
          <button
            onClick={onSwitchUser}
            className={cn(
              'w-full flex items-center hover:bg-white/5 rounded-md transition-all',
              collapsed ? 'justify-center p-1' : 'gap-3 px-2 py-2 text-left'
            )}
          >
            <Avatar initials={currentUser.initials} color={currentUser.color} size={36} />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-white truncate">{currentUser.name}</div>
                <div className="text-xs text-emerald-300/60 truncate">{currentUser.roleLabel}</div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* ===================================================== */}
      {/* MAIN AREA                                              */}
      {/* ===================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <header className="h-11 flex items-center gap-2 px-3 border-b border-border bg-background/80 backdrop-blur-sm flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <HeaderClock />
            <HeaderWeather />
            <span className="text-xs text-muted-foreground/40 font-light">,</span>
            <span className="text-xs text-muted-foreground font-medium">Xin chào, <strong className="text-foreground font-semibold">{currentUser.name}</strong></span>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="btn-compact"
              onClick={() => setTheme(currentTheme === 'dark' ? 'light' : 'dark')}
              title="Đổi giao diện Sáng/Tối"
            >
              {currentTheme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </Button>
            <button
              onClick={onOpenNotifications}
              className="relative w-7 h-7 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
              title="Thông báo"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-danger text-danger-foreground text-[9px] font-bold flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
            <div className="w-px h-5 bg-border mx-1" />
            <CreateDropdown />
          </div>
        </header>

        {/* Ticker / Scrolling Notification Bar */}
        <div className="h-7 bg-amber-500/10 dark:bg-amber-500/15 border-b border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs flex items-center px-3 gap-2 overflow-hidden flex-shrink-0">
          <div className="flex items-center gap-1.5 font-bold flex-shrink-0 border-r border-amber-500/20 pr-2">
            <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-bounce" />
            <span className="uppercase tracking-wider">Tin nhanh công trường:</span>
          </div>
          <div className="flex-1 overflow-hidden relative w-full h-full flex items-center">
            <div className="absolute whitespace-nowrap animate-marquee flex items-center gap-10">
              <style>{`
                @keyframes marquee {
                  0% { transform: translateX(100%); }
                  100% { transform: translateX(-100%); }
                }
                .animate-marquee {
                  animation: marquee 35s linear infinite;
                }
              `}</style>
              <span className="flex items-center gap-1.5">🚀 <strong className="text-foreground">Dự án Diamond Park:</strong> Hoàn thành đổ bê tông sàn T14 vượt tiến độ 2 ngày.</span>
              <span className="text-muted-foreground/30">|</span>
              <span className="flex items-center gap-1.5">⚠️ <strong className="text-foreground">Thời tiết nắng nóng:</strong> Nhiệt độ cao điểm 39°C tại Hà Nội, chỉ huy trưởng nhắc nhở công nhân bổ sung nước và nghỉ ngơi hợp lý.</span>
              <span className="text-muted-foreground/30">|</span>
              <span className="flex items-center gap-1.5">💼 <strong className="text-foreground">Tài chính:</strong> Hồ sơ nghiệm thu đợt 3 của thầu phụ Hưng Thịnh đã được duyệt chi.</span>
              <span className="text-muted-foreground/30">|</span>
              <span className="flex items-center gap-1.5">📢 <strong className="text-foreground">An toàn lao động:</strong> Lớp tập huấn an toàn định kỳ sẽ diễn ra vào 14h00 Thứ Sáu tới.</span>
            </div>
          </div>
        </div>

        {/* CONTENT — Figma-maximized canvas */}
        <main className="flex-1 overflow-hidden bg-background">{children}</main>
      </div>
    </div>
  )
}

function HeaderClock() {
  const [time, setTime] = useState<Date | null>(null)

  useEffect(() => {
    setTime(new Date())
    const timer = setInterval(() => {
      setTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  if (!time) return null

  const timeStr = time.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })

  const dateStr = time.toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  })

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground border-r border-border pr-3 h-5">
      <Clock className="w-4 h-4 text-primary" />
      <span className="font-semibold text-foreground tabular-nums">{timeStr}</span>
      <span className="text-xs text-muted-foreground/60 hidden md:inline">|</span>
      <span className="text-xs text-muted-foreground/80 hidden md:inline">{dateStr}</span>
    </div>
  )
}

function HeaderWeather() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground pl-1.5">
      <CloudSun className="w-4 h-4 text-amber-500 animate-pulse" />
      <span className="font-medium text-foreground text-xs md:text-sm">29°C</span>
      <span className="text-xs text-muted-foreground/70 hidden sm:inline">Hà Nội · Nắng nhẹ</span>
    </div>
  )
}


