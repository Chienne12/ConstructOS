import { cn } from '@/lib/utils'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

export function KpiCol({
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
          <TrendIcon className="w-3.5 h-3.5 mr-0.5" />
          {trendValue}
        </span>
      </div>
      <div className="text-mono-num text-2xl font-bold tracking-tight text-foreground tabular-nums leading-none">
        {value}
      </div>
    </div>
  )
}
