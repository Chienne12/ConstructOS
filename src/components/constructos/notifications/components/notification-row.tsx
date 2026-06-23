import { cn } from '@/lib/utils'
import {
  AlertTriangle,
  Clock,
  Wallet,
  Calculator,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react'
import { fmtDateTime, fmtRelative, type Notification } from '../../data'

export const KIND_ICONS = {
  overdue: AlertTriangle,
  due_soon: Clock,
  assigned: CheckCircle2,
  mention: MessageSquare,
  payment: Wallet,
  cost_alert: Calculator,
  acceptance: CheckCircle2,
} as const

export const KIND_LABELS = {
  overdue: 'Quá hạn',
  due_soon: 'Sắp đến hạn',
  assigned: 'Giao việc',
  mention: 'Nhắc đến',
  payment: 'Thanh toán',
  cost_alert: 'Cảnh báo chi phí',
  acceptance: 'Nghiệm thu',
} as const

export const SEVERITY_STYLES = {
  danger: { dot: 'bg-danger', text: 'text-danger', bg: 'bg-danger/5' },
  warning: { dot: 'bg-warning', text: 'text-warning', bg: 'bg-warning/5' },
  info: { dot: 'bg-info', text: 'text-info', bg: '' },
} as const

export function NotificationRow({ n }: { n: Notification }) {
  const Icon = KIND_ICONS[n.kind as keyof typeof KIND_ICONS] || AlertTriangle
  const styles = SEVERITY_STYLES[n.severity as keyof typeof SEVERITY_STYLES] || SEVERITY_STYLES.info
  return (
    <div className={cn('px-4 py-3 hover:bg-accent/40 row-hover', !n.read && styles.bg)}>
      <div className="flex items-start gap-3">
        <div className={cn('w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0', styles.text, 'bg-current/10')}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-smol font-medium">{n.title}</span>
            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
            <span className={cn('text-[10px] px-1.5 py-0.5 rounded border', styles.text, 'border-current/30')}>
              {KIND_LABELS[n.kind as keyof typeof KIND_LABELS]}
            </span>
          </div>
          <p className="text-mini text-muted-foreground mt-0.5">{n.body}</p>
          <div className="text-[10px] text-muted-foreground/70 mt-1 flex items-center gap-2">
            <span className="text-mono-num">{fmtDateTime(n.at)}</span>
            <span>·</span>
            <span>{fmtRelative(n.at)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
