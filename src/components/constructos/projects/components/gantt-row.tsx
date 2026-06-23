import { useMemo } from 'react'
import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { Avatar } from '../../ui-bits'
import { USERS, fmtDate, type WBNode, type User as DataUser } from '../../data'
import { cn } from '@/lib/utils'

export function GanttRow({
  node,
  level,
  startMs,
  totalMs,
  selected,
  onSelect,
  expanded,
  onToggle,
  onShowParticipants,
  displaySettings,
  onAddChild,
}: {
  node: WBNode
  level: number
  startMs: number
  totalMs: number
  selected: boolean
  onSelect: (id: string) => void
  expanded: Set<string>
  onToggle: (id: string) => void
  onShowParticipants: (name: string, users: DataUser[]) => void
  displaySettings: { showAvatars: boolean; showCriticalPath: boolean; showTodayLine: boolean }
  onAddChild: (node: WBNode) => void
}) {
  const left = ((new Date(node.startDate).getTime() - startMs) / totalMs) * 100
  const width = ((new Date(node.endDate).getTime() - new Date(node.startDate).getTime()) / totalMs) * 100
  const isCritical = node.isCritical && displaySettings.showCriticalPath
  const isPhase = node.type === 'phase'

  const barColor = node.progress === 100 ? 'bg-success' :
    isCritical ? 'bg-danger' :
      isPhase ? 'bg-info' : 'bg-info/70'

  const hasChildren = !!node.children?.length
  const isOpen = expanded.has(node.id)

  const nodeUsers = useMemo(() => {
    const ids = new Set<string>()
    function collect(n: WBNode) {
      if (n.assigneeIds && n.assigneeIds.length > 0) {
        n.assigneeIds.forEach((id) => ids.add(id))
      } else if (n.assigneeId) {
        ids.add(n.assigneeId)
      }
      if (n.children) {
        n.children.forEach(collect)
      }
    }
    collect(node)
    return Array.from(ids)
      .map((id) => USERS.find((u) => u.id === id))
      .filter(Boolean) as DataUser[]
  }, [node])

  return (
    <div className="flex border-b border-border/40 hover:bg-accent/30 row-hover group/row">
      <button
        onClick={() => onSelect(node.id)}
        onDoubleClick={() => hasChildren && onToggle(node.id)}
        className={cn(
          'w-[360px] flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 border-r border-border text-mini text-left hover:bg-accent/40 font-normal truncate min-w-0 transition-colors',
          selected && 'bg-primary/10 hover:bg-primary/15',
        )}
        style={{ paddingLeft: 12 + level * 14 }}
      >
        {hasChildren ? (
          <span
            onClick={(e) => {
              e.stopPropagation()
              onToggle(node.id)
            }}
            className="w-3.5 h-3.5 flex items-center justify-center text-muted-foreground hover:text-foreground mr-0.5"
          >
            {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </span>
        ) : (
          <span className="w-3.5 h-3.5 flex items-center justify-center mr-0.5">
            <span className={cn('w-1 h-1 rounded-full', node.isCritical ? 'bg-danger' : 'bg-muted-foreground/50')} />
          </span>
        )}
        <span className={cn(
          'flex-shrink-0 mr-0.5',
          node.type === 'phase' && 'text-warning',
          node.type === 'item' && 'text-info',
          node.type === 'task' && 'text-muted-foreground',
        )}>
          {node.type === 'phase' ? '◆' : node.type === 'item' ? '▪' : '·'}
        </span>
        <span className="flex-1 text-left truncate mr-1.5">{node.name}</span>
        {node.type !== 'task' && (
          <span
            onClick={(e) => {
              e.stopPropagation()
              onAddChild(node)
            }}
            className="opacity-0 group-hover/row:opacity-100 w-5 h-5 rounded hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground transition-all flex-shrink-0"
            title={`Thêm hạng mục/công việc con dưới ${node.name}`}
          >
            <Plus className="w-3 h-3" />
          </span>
        )}
      </button>
      <div className="flex-1 relative h-7 min-w-0">
        {/* grid */}
        <div className="absolute inset-0 grid grid-cols-22 pointer-events-none">
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} className="border-r border-border/20 last:border-r-0" />
          ))}
        </div>
        {/* bar */}
        <button
          onClick={() => onSelect(node.id)}
          className={cn(
            'absolute top-1 bottom-1 rounded-sm border transition-all hover:brightness-110',
            isCritical ? 'border-danger/50 critical-glow' : 'border-transparent',
            selected && 'ring-2 ring-primary/40',
          )}
          style={{ left: `${left}%`, width: `${width}%`, backgroundColor: isCritical ? 'rgb(239 68 68 / 0.15)' : 'rgb(20 184 166 / 0.15)' }}
          title={`${node.name} — ${node.progress}% · ${fmtDate(node.startDate)} → ${fmtDate(node.endDate)}`}
        >
          <div className={cn('absolute inset-y-0 left-0 rounded-sm', barColor)} style={{ width: `${node.progress}%` }} />
          <div className={cn('absolute inset-0 flex items-center px-1.5 overflow-hidden')}>
            <span className="text-[10px] text-white font-medium truncate drop-shadow">
              {node.progress}%
            </span>
          </div>
        </button>

        {/* Avatars */}
        {displaySettings.showAvatars && nodeUsers.length > 0 && (
          <div
            className="absolute top-1 bottom-1 flex items-center gap-1 z-20"
            style={{ left: `calc(${left}% + ${width}% + 12px)` }}
          >
            <div className="flex items-center -space-x-1">
              {nodeUsers.slice(0, 3).map((u) => (
                <Avatar
                  key={u.id}
                  initials={u.initials}
                  color={u.color}
                  size={18}
                  ring
                  title={u.name}
                />
              ))}
              {nodeUsers.length > 3 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onShowParticipants(node.name, nodeUsers)
                  }}
                  className="w-[18px] h-[18px] rounded-full bg-muted border border-border text-muted-foreground flex items-center justify-center font-bold text-[9px] ring-1 ring-background hover:bg-accent hover:text-foreground transition-colors ml-0.5"
                  title="Xem tất cả người tham gia"
                >
                  ...
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
