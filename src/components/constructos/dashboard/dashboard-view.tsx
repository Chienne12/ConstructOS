'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Clock, CheckCircle2, ArrowUpRight } from 'lucide-react'
import { Card } from '@/components/ui/card'

import {
  PROJECTS,
  TASKS,
  INVOICES,
  BUDGETS,
  NOTIFICATIONS,
  vndCompact,
  daysUntil,
  userById,
} from '../data'

import { PriorityPill } from '../ui-bits'
import { KpiCol } from './components/kpi-col'
import { ProjectRow } from './components/project-row'
import { MiniGantt } from './components/mini-gantt'

export function DashboardView({ onNavigate }: { onNavigate: (v: string) => void }) {
  const kpis = useMemo(() => {
    const overdueTasks = TASKS.filter((t) => t.status !== 'done' && daysUntil(t.dueDate) < 0).length
    const overdueInvoices = INVOICES.filter(
      (i) => i.kind === 'receivable' && i.status !== 'not_due' && i.paidAmount < i.total,
    ).length
    const overBudget = BUDGETS.filter((b) => b.actual > b.budget).length
    const totalOverdueAR = INVOICES.filter(
      (i) => i.kind === 'receivable' && i.status !== 'not_due',
    ).reduce((s, i) => s + (i.total - i.paidAmount), 0)
    return {
      activeProjects: PROJECTS.filter((p) => p.status !== 'completed').length,
      overdueTasks,
      overdueInvoices,
      overBudget,
      totalOverdueAR,
    }
  }, [])

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[1600px] mx-auto p-4 space-y-4">
        {/* KPI ROW — Stripe-style horizontal compact bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border bg-card rounded-xl border border-border/80 shadow-sm overflow-hidden flex-shrink-0">
          <KpiCol
            label="Số dự án đang chạy"
            value={String(kpis.activeProjects)}
            trend="up"
            trendValue="2%"
            tone="success"
          />
          <KpiCol
            label="Công việc quá hạn"
            value={String(kpis.overdueTasks)}
            trend="up"
            trendValue="3%"
            tone="danger"
          />
          <KpiCol
            label="Công nợ phải thu quá hạn"
            value={vndCompact(kpis.totalOverdueAR)}
            trend="down"
            trendValue="6%"
            tone="success"
          />
          <KpiCol
            label="Hạng mục vượt ngân sách"
            value={String(kpis.overBudget)}
            trend="up"
            trendValue="1.8%"
            tone="danger"
          />
        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* PORTFOLIO — Takes 2 cols */}
          <Card className="lg:col-span-2 p-0 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
              <div>
                <h2 className="text-smol font-semibold">Danh mục dự án</h2>
                <p className="text-[11px] text-muted-foreground">Portfolio · 4 dự án · Tổng GT HĐ 1,785 tỷ ₫</p>
              </div>
              <button onClick={() => onNavigate('projects')} className="text-mini text-primary hover:underline flex items-center gap-1">
                Xem tất cả <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <div className="divide-y divide-border">
              {PROJECTS.map((p) => (
                <ProjectRow key={p.id} project={p} onNavigate={onNavigate} />
              ))}
            </div>
          </Card>

          {/* AGENDA — Today */}
          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border">
              <h2 className="text-smol font-semibold flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-primary" />
                Hôm nay
              </h2>
              <p className="text-[11px] text-muted-foreground">Công việc đến hạn & cần xử lý</p>
            </div>
            <div className="divide-y divide-border max-h-[420px] overflow-y-auto">
              {TASKS.filter((t) => {
                const d = daysUntil(t.dueDate)
                return t.status !== 'done' && d <= 1
              }).slice(0, 6).map((t) => {
                const d = daysUntil(t.dueDate)
                return (
                  <button
                    key={t.id}
                    onClick={() => onNavigate('tasks')}
                    className="w-full text-left px-4 py-2 hover:bg-accent/50 row-hover group"
                  >
                    <div className="flex items-start gap-2">
                      <span className={cn(
                        'mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0',
                        d < 0 ? 'bg-danger' : d === 0 ? 'bg-warning' : 'bg-info',
                      )} />
                      <div className="flex-1 min-w-0">
                        <div className="text-mini font-medium truncate">{t.title}</div>
                        <div className="flex items-center gap-1.5 mt-1 text-[11px] text-muted-foreground">
                          <span className="truncate">{t.projectName}</span>
                          <span>·</span>
                          <span className={cn('font-medium', d < 0 ? 'text-danger' : d === 0 ? 'text-warning' : 'text-info')}>
                            {d < 0 ? `Quá hạn ${Math.abs(d)} ngày` : d === 0 ? 'Hôm nay' : `${d} ngày nữa`}
                          </span>
                        </div>
                      </div>
                      <PriorityPill priority={t.priority} className="flex-shrink-0" />
                    </div>
                  </button>
                )
              })}
              {TASKS.filter((t) => {
                const d = daysUntil(t.dueDate)
                return t.status !== 'done' && d <= 1
              }).length === 0 && (
                <div className="px-4 py-8 text-center text-mini text-muted-foreground">
                  <CheckCircle2 className="w-5 h-5 mx-auto mb-2 text-success" />
                  Không có công việc đến hạn hôm nay
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* BOTTOM ROW */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* MINI GANTT */}
          <Card className="lg:col-span-2 p-0 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-smol font-semibold">Tiến độ Diamond Park — Phase 1 (Gantt)</h2>
                <p className="text-[11px] text-muted-foreground">Đường găng được làm nổi bật · 5 giai đoạn</p>
              </div>
              <button onClick={() => onNavigate('projects')} className="text-mini text-primary hover:underline flex items-center gap-1">
                Mở Gantt đầy đủ <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <MiniGantt />
          </Card>

          {/* NOTIFICATIONS */}
          <Card className="p-0 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border flex items-center justify-between">
              <h2 className="text-smol font-semibold">Hoạt động gần đây</h2>
              <button onClick={() => onNavigate('notifications')} className="text-mini text-primary hover:underline">Tất cả</button>
            </div>
            <div className="divide-y divide-border max-h-[420px] overflow-y-auto">
              {NOTIFICATIONS.slice(0, 6).map((n) => (
                <div key={n.id} className="px-4 py-2.5 hover:bg-accent/50">
                  <div className="flex items-start gap-2">
                    <span className={cn(
                      'mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0',
                      n.severity === 'danger' && 'bg-danger',
                      n.severity === 'warning' && 'bg-warning',
                      n.severity === 'info' && 'bg-info',
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="text-mini font-medium leading-tight">{n.title}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.body}</div>
                      <div className="text-[10px] text-muted-foreground/70 mt-1">{n.at}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
