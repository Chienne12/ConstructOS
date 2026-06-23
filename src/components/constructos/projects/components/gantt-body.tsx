import { GanttRow } from './gantt-row'
import { type WBNode, type User as DataUser } from '../../data'

export function GanttBody({
  nodes,
  expanded,
  selected,
  onSelect,
  onToggle,
  onShowParticipants,
  displaySettings,
  onAddChild,
}: {
  nodes: WBNode[]
  expanded: Set<string>
  selected: string | null
  onSelect: (id: string) => void
  onToggle: (id: string) => void
  onShowParticipants: (name: string, users: DataUser[]) => void
  displaySettings: { showAvatars: boolean; showCriticalPath: boolean; showTodayLine: boolean }
  onAddChild: (node: WBNode) => void
}) {
  const startMs = new Date('2025-08-01').getTime()
  const endMs = new Date('2027-06-30').getTime()
  const totalMs = endMs - startMs
  const todayMs = new Date('2026-06-21').getTime()
  const todayPct = ((todayMs - startMs) / totalMs) * 100

  const rows: { node: WBNode; level: number }[] = []
  function walk(list: WBNode[], level: number) {
    list.forEach((n) => {
      rows.push({ node: n, level })
      if (n.children && expanded.has(n.id)) walk(n.children, level + 1)
    })
  }
  walk(nodes, 0)

  return (
    <div className="relative min-w-[1100px]">
      {/* Today indicator */}
      {displaySettings.showTodayLine && (
        <div
          className="absolute top-0 bottom-0 w-px bg-danger z-10 pointer-events-none"
          style={{ left: `calc(360px + ${todayPct}% * (100% - 360px) / 100%)` }}
        >
          <div className="absolute top-1 -left-1 w-2 h-2 rounded-full bg-danger" />
          <div className="absolute top-3 -left-6 text-[9px] text-danger font-medium bg-background px-1 rounded">Hôm nay</div>
        </div>
      )}

      {rows.map(({ node, level }) => (
        <GanttRow
          key={node.id}
          node={node}
          level={level}
          startMs={startMs}
          totalMs={totalMs}
          selected={selected === node.id}
          onSelect={onSelect}
          expanded={expanded}
          onToggle={onToggle}
          onShowParticipants={onShowParticipants}
          displaySettings={displaySettings}
          onAddChild={onAddChild}
        />
      ))}
    </div>
  )
}
