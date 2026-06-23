import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'

export function SummaryCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string
  value: string
  sub: string
  tone: 'info' | 'success' | 'warning' | 'danger'
}) {
  const toneClass = {
    info: 'text-info',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
  }[tone]
  return (
    <Card className="p-3">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className={cn('text-mono-num text-lg font-semibold tabular-nums mt-0.5', toneClass)}>{value}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{sub}</div>
    </Card>
  )
}
