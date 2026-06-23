import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { vnd, vndCompact, type ReceivableStatus } from '../../data'

const AGING_BUCKETS: { key: ReceivableStatus; label: string; color: string }[] = [
  { key: 'not_due', label: 'Chưa đến hạn', color: 'text-muted-foreground' },
  { key: 'overdue_1_30', label: '1–30 ngày', color: 'text-warning' },
  { key: 'overdue_31_60', label: '31–60 ngày', color: 'text-warning' },
  { key: 'overdue_61_90', label: '61–90 ngày', color: 'text-danger' },
  { key: 'overdue_90_plus', label: '> 90 ngày', color: 'text-danger' },
]

export function AgingChart({
  title,
  data,
}: {
  title: string
  data: Record<ReceivableStatus, { count: number; amount: number; outstanding: number }>
}) {
  const total = AGING_BUCKETS.reduce((s, b) => s + data[b.key].outstanding, 0)
  return (
    <Card className="p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-smol font-semibold">{title}</h3>
        <span className="text-mono-num text-mini font-medium tabular-nums">{vndCompact(total)}</span>
      </div>
      <div className="flex h-2 rounded-full overflow-hidden bg-muted">
        {AGING_BUCKETS.map((b) => {
          const pct = total > 0 ? (data[b.key].outstanding / total) * 100 : 0
          const color =
            b.key === 'not_due' ? 'bg-muted-foreground/50' :
            b.key === 'overdue_1_30' ? 'bg-warning' :
            b.key === 'overdue_31_60' ? 'bg-warning/70' :
            b.key === 'overdue_61_90' ? 'bg-danger/80' :
            'bg-danger'
          return (
            <div
              key={b.key}
              className={cn('h-full', color)}
              style={{ width: `${pct}%` }}
              title={`${b.label}: ${vnd(data[b.key].outstanding)}`}
            />
          )
        })}
      </div>
      <div className="grid grid-cols-5 gap-2 mt-2 text-[11px]">
        {AGING_BUCKETS.map((b) => (
          <div key={b.key}>
            <div className={cn('text-[10px] truncate', b.color)}>{b.label}</div>
            <div className="text-mono-num font-medium tabular-nums">{vndCompact(data[b.key].outstanding)}</div>
            <div className="text-[10px] text-muted-foreground">{data[b.key].count} hóa đơn</div>
          </div>
        ))}
      </div>
    </Card>
  )
}
