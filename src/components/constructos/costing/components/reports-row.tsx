import { cn } from '@/lib/utils'

export function Row({
  label,
  value,
  tone,
  bold,
  big,
}: {
  label: string
  value: string
  tone: 'success' | 'danger' | 'neutral'
  bold?: boolean
  big?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={cn('text-muted-foreground', bold && 'text-foreground font-medium')}>{label}</span>
      <span
        className={cn(
          'text-mono-num tabular-nums',
          tone === 'success' && 'text-success',
          tone === 'danger' && 'text-danger',
          bold && 'font-semibold',
          big && 'text-base',
        )}
      >
        {value}
      </span>
    </div>
  )
}
