'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  CircleDot,
} from 'lucide-react'
import {
  PROJECTS,
  TASKS,
  INVOICES,
  BUDGETS,
  NOTIFICATIONS,
  USERS,
  WBS_P1,
  vnd,
  vndCompact,
  fmtDate,
  fmtRelative,
  daysUntil,
  userById,
  type Project,
  type ProjectStatus,
} from './data'
import {
  ProjectStatusBadge,
  PriorityPill,
  Avatar,
  AvatarGroup,
  ProgressBar,
  AgingBadge,
} from './ui-bits'
import { Card } from '@/components/ui/card'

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


        {/* KPI ROW — Stripe-style info density */}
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
                const assignees = t.assigneeIds.map((id) => userById(id)!).filter(Boolean)
                return (
                  <button
                    key={t.id}
                    onClick={() => onNavigate('tasks')}
                    className="w-full text-left px-4 py-2 hover:bg-accent/50 row-hover group"
                  >
                    <div className="flex items-start gap-2">
                      <span className={cn(
                        'mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0',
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
                      'mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0',
                      n.severity === 'danger' && 'bg-danger',
                      n.severity === 'warning' && 'bg-warning',
                      n.severity === 'info' && 'bg-info',
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="text-mini font-medium leading-tight">{n.title}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{n.body}</div>
                      <div className="text-[10px] text-muted-foreground/70 mt-1">{fmtRelative(n.at)}</div>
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

// ============================================================================
// KPI CARD
// ============================================================================

function KpiCol({
  label,
  value,
  trend,
  trendValue,
  tone,
}: {
  label: string
  value: string
  trend: 'up' | 'down'
  trendValue: string
  tone: 'success' | 'danger' | 'warning' | 'info'
}) {
  const TrendIcon = trend === 'up' ? ArrowUpRight : ArrowDownRight
  const trendColor = tone === 'danger' || tone === 'warning' ? 'text-danger' : 'text-success'
  return (
    <div className="px-4 py-2.5 flex flex-col justify-between gap-1 hover:bg-accent/20 transition-colors">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted-foreground/80">{label}</span>
        <span className={cn('flex items-center text-[11px] font-bold tabular-nums', trendColor)}>
          <TrendIcon className="w-3 h-3 mr-0.5" />
          {trendValue}
        </span>
      </div>
      <div className="text-mono-num text-2xl font-bold tracking-tight text-foreground tabular-nums leading-none">
        {value}
      </div>
    </div>
  )
}

// ============================================================================
// PROJECT ROW
// ============================================================================

function ProjectRow({ project, onNavigate }: { project: Project; onNavigate: (v: string) => void }) {
  return (
    <button
      onClick={() => onNavigate('projects')}
      className="w-full text-left px-4 py-3 hover:bg-accent/40 row-hover"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-md flex items-center justify-center text-white text-mini font-bold flex-shrink-0"
          style={{ backgroundColor: project.avatarColor }}
        >
          {project.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="text-smol font-medium truncate">{project.name}</div>
            <ProjectStatusBadge status={project.status} />
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
            <span>{project.location}</span>
            <span>·</span>
            <span>PM: {project.pm}</span>
            <span>·</span>
            <span className="text-mono-num">{fmtDate(project.startDate)} → {fmtDate(project.endDate)}</span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <ProgressBar value={project.progress} status={project.status} className="flex-1" />
            <span className="text-mono-num text-mini font-medium tabular-nums w-9 text-right">{project.progress}%</span>
            <span className="text-[11px] text-muted-foreground text-mono-num tabular-nums min-w-[130px] text-right">
              {vndCompact(project.contractValue * (project.progress / 100))} / {vndCompact(project.contractValue)}
            </span>
          </div>
        </div>
      </div>
    </button>
  )
}

// ============================================================================
// MINI GANTT
// ============================================================================

function MiniGantt() {
  // Show 5 phases as horizontal bars over a 24-month timeline
  const startMs = new Date('2025-08-01').getTime()
  const endMs = new Date('2027-06-30').getTime()
  const totalMs = endMs - startMs

  function pct(iso: string) {
    return ((new Date(iso).getTime() - startMs) / totalMs) * 100
  }

  return (
    <div className="p-4">
      {/* Month grid header */}
      <div className="flex items-center text-[10px] text-muted-foreground mb-2 border-b border-border pb-1">
        <div className="w-44 flex-shrink-0">Giai đoạn</div>
        <div className="flex-1 relative h-4">
          {['08/25', '11/25', '02/26', '05/26', '08/26', '11/26', '02/27', '05/27'].map((m, i) => (
            <span
              key={m}
              className="absolute text-mono-num tabular-nums"
              style={{ left: `${(i / 7) * 100}%`, transform: 'translateX(-50%)' }}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        {WBS_P1.map((phase) => {
          const left = pct(phase.startDate)
          const width = pct(phase.endDate) - pct(phase.startDate)
          const color = phase.progress === 100 ? 'bg-success' :
            phase.isCritical && phase.progress < 100 ? 'bg-warning' :
            'bg-info'
          return (
            <div key={phase.id} className="flex items-center group">
              <div className="w-44 flex-shrink-0 text-mini text-foreground/90 truncate pr-2">
                {phase.name}
              </div>
              <div className="flex-1 relative h-6 bg-muted/30 rounded-sm">
                {/* grid lines */}
                <div className="absolute inset-0 grid grid-cols-8 pointer-events-none">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="border-r border-border/40 last:border-r-0" />
                  ))}
                </div>
                {/* bar */}
                <div
                  className={cn(
                    'absolute top-1 bottom-1 rounded-sm flex items-center px-2 transition-opacity',
                    color,
                    phase.isCritical && 'critical-glow',
                  )}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  title={`${phase.name} — ${phase.progress}%`}
                >
                  <span className="text-[10px] text-white font-medium truncate">
                    {phase.progress}%
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex items-center gap-4 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-success" /> Hoàn thành</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-warning critical-glow" /> Đường găng</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-info" /> Đang thi công</div>
      </div>
    </div>
  )
}
