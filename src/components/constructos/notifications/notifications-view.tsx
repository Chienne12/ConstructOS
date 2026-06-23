'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Bell,
  AlertTriangle,
  Clock,
  Mail,
  Settings,
  Check,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'

import { NOTIFICATIONS } from '../data'

import { NotificationRow } from './components/notification-row'
import { FilterPill } from './components/filter-pill'
import { SettingRow } from './components/setting-row'

export function NotificationsCenter({
  onClose,
  onMarkAllRead,
}: {
  onClose: () => void
  onMarkAllRead: () => void
}) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'overdue'>('all')
  const [dailyDigest, setDailyDigest] = useState(true)
  const [emailOverdue] = useState(true) // always true per FR-13 criterion 5
  const [digestTime, setDigestTime] = useState('08:00')
  const [weekdays, setWeekdays] = useState<Set<number>>(new Set([1, 2, 3, 4, 5, 6]))

  const filtered = useMemo(() => {
    return NOTIFICATIONS.filter((n) => {
      if (filter === 'unread') return !n.read
      if (filter === 'overdue') return n.kind === 'overdue' || n.severity === 'danger'
      return true
    })
  }, [filter])

  const unread = NOTIFICATIONS.filter((n) => !n.read).length
  const overdue = NOTIFICATIONS.filter((n) => n.kind === 'overdue').length

  const weekdayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2">
        <Bell className="w-4 h-4 text-primary" />
        <h1 className="text-base font-semibold">Thông báo & Nhắc việc</h1>
        <span className="text-mini text-muted-foreground">· {unread} chưa đọc</span>
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="btn-compact" onClick={onMarkAllRead}>
            <Check className="w-3.5 h-3.5" />
            Đánh dấu tất cả đã đọc
          </Button>
          <Button variant="ghost" size="sm" className="btn-compact" onClick={onClose}>
            <X className="w-3.5 h-3.5" />
            Đóng
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-border px-4 py-2 flex items-center gap-1.5">
        <FilterPill active={filter === 'all'} onClick={() => setFilter('all')} label={`Tất cả (${NOTIFICATIONS.length})`} />
        <FilterPill active={filter === 'unread'} onClick={() => setFilter('unread')} label={`Chưa đọc (${unread})`} />
        <FilterPill active={filter === 'overdue'} onClick={() => setFilter('overdue')} label={`Quá hạn / Cảnh báo (${overdue})`} tone="danger" />
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* List */}
        <ScrollArea className="flex-1">
          <div className="divide-y divide-border">
            {filtered.map((n) => <NotificationRow key={n.id} n={n} />)}
          </div>
        </ScrollArea>

        {/* Settings */}
        <aside className="w-[300px] flex-shrink-0 border-l border-border bg-muted/20 p-4 space-y-4 overflow-y-auto">
          <div>
            <h3 className="text-smol font-semibold flex items-center gap-1.5 mb-3">
              <Settings className="w-3.5 h-3.5" /> Cấu hình nhắc việc
            </h3>

            <div className="space-y-3">
              <SettingRow label="Cảnh báo quá hạn qua Email" desc="Bắt buộc bật (FR-13). Cảnh báo đỏ — không thể tắt.">
                <Switch checked={emailOverdue} disabled />
                <span className="text-[10px] text-muted-foreground">Bật cố định</span>
              </SettingRow>

              <SettingRow label="Bản tóm tắt hằng ngày" desc="Gửi email tóm tắt công việc hằng ngày (daily digest).">
                <Switch checked={dailyDigest} onCheckedChange={setDailyDigest} />
              </SettingRow>

              {dailyDigest && (
                <div className="pl-3 border-l-2 border-border space-y-2">
                  <div>
                    <label className="text-[11px] text-muted-foreground block mb-1">Khung giờ gửi</label>
                    <select
                      value={digestTime}
                      onChange={(e) => setDigestTime(e.target.value)}
                      className="w-full h-7 px-2 text-mini rounded border border-border bg-background"
                    >
                      {['06:00', '07:00', '08:00', '09:00', '10:00', '17:00', '18:00'].map((t) => (
                        <option key={t} value={t}>{t} (UTC+7)</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] text-muted-foreground block mb-1">Ngày gửi trong tuần</label>
                    <div className="flex items-center gap-1">
                      {weekdayLabels.map((d, i) => {
                        const dayNum = i + 1
                        const isOn = weekdays.has(dayNum)
                        return (
                          <button
                            key={d}
                            onClick={() => {
                              setWeekdays((prev) => {
                                const next = new Set(prev)
                                if (next.has(dayNum)) next.delete(dayNum)
                                else next.add(dayNum)
                                return next
                              })
                            }}
                            className={cn(
                              'w-7 h-7 rounded text-[11px] font-medium border',
                              isOn ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-muted-foreground border-border hover:bg-accent',
                            )}
                          >
                            {d}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-border text-left">
            <h4 className="text-mini font-semibold mb-2">Lịch trình nhắc việc</h4>
            <div className="space-y-1.5 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-warning" />
                <span>Còn 1 ngày — Email + in-app</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-warning" />
                <span>Còn 3 giờ — In-app</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-danger" />
                <span>Còn 1 giờ — Email + in-app</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-3 h-3 text-danger" />
                <span>Quá hạn — Email + in-app (cảnh báo đỏ)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-border text-left">
            <h4 className="text-mini font-semibold mb-2 flex items-center gap-1">
              <Mail className="w-3 h-3" /> Kênh Email
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Email được gửi qua dịch vụ SMTP của Google (Gmail/Google) đến địa chỉ email đăng ký của người dùng.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
