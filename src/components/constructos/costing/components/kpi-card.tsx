import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'

export function KpiCard({
  label,
  value,
  sub,
  icon,
  tone,
}: {
  label: string
  value: string
  sub: string
  icon: React.ReactNode
  tone: 'info' | 'success' | 'warning' | 'danger'
}) {
  const toneBg = {
    info: 'bg-info/10 text-info',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  }[tone]
  return (
    <Card className="p-3">
      <div className="flex items-start justify-between mb-2">
        <div className={cn('w-7 h-7 rounded-md flex items-center justify-center', toneBg)}>{icon}</div>
      </div>
      <div className="text-mono-num text-lg font-semibold tabular-nums tracking-tight">{value}</div>
      <div className="text-mini font-medium mt-0.5">{label}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{sub}</div>
    </Card>
  )
}
