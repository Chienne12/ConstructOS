'use client'

import { cn } from '@/lib/utils'
import type {
  Priority,
  ProjectStatus,
  PaymentStatus,
  ReceivableStatus,
  TaskStatus,
  CostCategory,
  Role,
} from './data'
import {
  PRIORITY_LABELS,
  PROJECT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  AGING_LABELS,
  STATUS_LABELS,
  COST_CATEGORY_LABELS,
} from './data'

// ============================================================================
// PRIORITY PILL
// ============================================================================

const PRIORITY_STYLES: Record<Priority, string> = {
  critical: 'bg-danger/10 text-danger border-danger/20',
  high: 'bg-warning/10 text-warning-foreground border-warning/30 dark:text-warning',
  normal: 'bg-muted text-muted-foreground border-border',
  low: 'bg-secondary text-secondary-foreground border-border',
}

export function PriorityPill({ priority, className }: { priority: Priority; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium border',
        PRIORITY_STYLES[priority],
        className,
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          priority === 'critical' && 'bg-danger',
          priority === 'high' && 'bg-warning',
          priority === 'normal' && 'bg-muted-foreground',
          priority === 'low' && 'bg-muted-foreground/60',
        )}
      />
      {PRIORITY_LABELS[priority]}
    </span>
  )
}

// ============================================================================
// TASK STATUS BADGE
// ============================================================================

const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
  todo: 'bg-secondary text-secondary-foreground border-border',
  in_progress: 'bg-info/10 text-info border-info/20',
  review: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  done: 'bg-success/10 text-success border-success/20',
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border', TASK_STATUS_STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  )
}

// ============================================================================
// PROJECT STATUS BADGE
// ============================================================================

const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  on_track: 'bg-success/10 text-success border-success/20',
  at_risk: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  delayed: 'bg-danger/10 text-danger border-danger/20',
  completed: 'bg-muted text-muted-foreground border-border',
}

export function ProjectStatusBadge({
  status,
  className,
}: {
  status: ProjectStatus
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border', PROJECT_STATUS_STYLES[status], className)}>
      <span className={cn(
        'w-1.5 h-1.5 rounded-full',
        status === 'on_track' && 'bg-success',
        status === 'at_risk' && 'bg-warning',
        status === 'delayed' && 'bg-danger',
        status === 'completed' && 'bg-muted-foreground',
      )} />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  )
}

// ============================================================================
// PAYMENT STATUS BADGE
// ============================================================================

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  not_due: 'bg-muted text-muted-foreground border-border',
  eligible: 'bg-info/10 text-info border-info/20',
  requested: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  approved: 'bg-success/15 text-success border-success/30',
  paid: 'bg-success text-success-foreground border-success',
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border', PAYMENT_STATUS_STYLES[status])}>
      {status === 'paid' && <span className="w-1.5 h-1.5 rounded-full bg-success-foreground" />}
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  )
}

// ============================================================================
// AGING STATUS BADGE
// ============================================================================

const AGING_STYLES: Record<ReceivableStatus, string> = {
  not_due: 'bg-muted text-muted-foreground border-border',
  overdue_1_30: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  overdue_31_60: 'bg-warning/20 text-warning border-warning/40 dark:text-warning',
  overdue_61_90: 'bg-danger/15 text-danger border-danger/30',
  overdue_90_plus: 'bg-danger text-danger-foreground border-danger',
}

export function AgingBadge({ status }: { status: ReceivableStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap', AGING_STYLES[status])}>
      {AGING_LABELS[status]}
    </span>
  )
}

// ============================================================================
// COST CATEGORY PILL
// ============================================================================

const CATEGORY_STYLES: Record<CostCategory, string> = {
  materials: 'bg-success/10 text-success border-success/20',
  labor: 'bg-info/10 text-info border-info/20',
  equipment: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  subcontract: 'bg-danger/10 text-danger border-danger/20',
  overhead: 'bg-muted text-muted-foreground border-border',
}

export function CategoryPill({ category }: { category: CostCategory }) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap', CATEGORY_STYLES[category])}>
      {COST_CATEGORY_LABELS[category]}
    </span>
  )
}

// ============================================================================
// USER AVATAR (compact, initials)
// ============================================================================

export function Avatar({
  initials,
  color,
  size = 22,
  ring = false,
  title,
}: {
  initials: string
  color: string
  size?: number
  ring?: boolean
  title?: string
}) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center justify-center rounded-full text-white font-medium select-none flex-shrink-0',
        ring && 'ring-2 ring-background',
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: Math.max(9, size * 0.4),
      }}
    >
      {initials}
    </span>
  )
}

export function AvatarGroup({ users, max = 4, size = 22 }: { users: { initials: string; color: string; name?: string }[]; max?: number; size?: number }) {
  const shown = users.slice(0, max)
  const rest = users.length - shown.length
  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((u, i) => (
        <Avatar key={i} initials={u.initials} color={u.color} size={size} ring title={u.name} />
      ))}
      {rest > 0 && (
        <span
          className="inline-flex items-center justify-center rounded-full bg-muted text-muted-foreground ring-2 ring-background font-medium"
          style={{ width: size, height: size, fontSize: Math.max(9, size * 0.4) }}
        >
          +{rest}
        </span>
      )}
    </div>
  )
}

// ============================================================================
// ROLE BADGE
// ============================================================================

const ROLE_STYLES: Record<Role, string> = {
  Super_Admin: 'bg-danger/10 text-danger border-danger/20',
  Admin: 'bg-primary/10 text-primary border-primary/20',
  Owner: 'bg-warning/15 text-warning-foreground border-warning/30 dark:text-warning',
  PM: 'bg-info/10 text-info border-info/20',
  Engineer: 'bg-success/10 text-success border-success/20',
  Subcontractor: 'bg-secondary text-secondary-foreground border-border',
  Accountant: 'bg-success/15 text-success border-success/30',
  Viewer: 'bg-muted text-muted-foreground border-border',
}

export function RoleBadge({ role, label }: { role: Role; label?: string }) {
  return (
    <span className={cn('inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap', ROLE_STYLES[role])}>
      {label}
    </span>
  )
}

// ============================================================================
// VARIANCE INDICATOR — for budget vs actual
// ============================================================================

export function Variance({ budget, actual }: { budget: number; actual: number }) {
  const variance = budget - actual
  const pct = budget > 0 ? (variance / budget) * 100 : 0
  const isOver = variance < 0
  return (
    <div className="flex flex-col items-end">
      <span className={cn(
        'text-mono-num text-smol font-medium tabular-nums',
        isOver ? 'text-danger' : 'text-success',
      )}>
        {isOver ? '−' : '+'}{Math.abs(variance).toLocaleString('vi-VN')} ₫
      </span>
      <span className={cn(
        'text-tiny tabular-nums',
        isOver ? 'text-danger/80' : 'text-success/80',
      )}>
        {isOver ? 'Vượt' : 'Còn'} {Math.abs(pct).toFixed(1)}%
      </span>
    </div>
  )
}

// ============================================================================
// PROGRESS BAR — compact, with optional status color
// ============================================================================

export function ProgressBar({
  value,
  status,
  className,
  showLabel = false,
}: {
  value: number
  status?: ProjectStatus
  className?: string
  showLabel?: boolean
}) {
  const color =
    status === 'delayed' ? 'bg-danger' :
    status === 'at_risk' ? 'bg-warning' :
    status === 'completed' ? 'bg-success' :
    'bg-success'
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden min-w-[60px]">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
      {showLabel && (
        <span className="text-tiny text-mono-num text-muted-foreground tabular-nums w-9 text-right">
          {value}%
        </span>
      )}
    </div>
  )
}
