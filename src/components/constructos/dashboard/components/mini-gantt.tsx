import { cn } from '@/lib/utils'
import { WBS_P1 } from '../../data'

export function MiniGantt() {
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
