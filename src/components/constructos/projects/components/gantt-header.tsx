import { useMemo } from 'react'
import { Layers, Plus } from 'lucide-react'
import { type WBNode } from '../../data'

function countNodes(nodes: WBNode[]): number {
  let count = 0
  function walk(list: WBNode[]) {
    list.forEach((n) => {
      count++
      if (n.children) walk(n.children)
    })
  }
  walk(nodes)
  return count
}

export function GanttHeader({ currentWbs, onAddRoot }: { currentWbs: WBNode[]; onAddRoot: () => void }) {
  const months = useMemo(() => {
    const start = new Date('2025-08-01')
    const end = new Date('2027-06-30')
    const arr: { label: string; year: string }[] = []
    const cur = new Date(start)
    while (cur <= end) {
      const monthLabel = `T${cur.getMonth() + 1}`
      arr.push({ label: monthLabel, year: String(cur.getFullYear()) })
      cur.setMonth(cur.getMonth() + 1)
    }
    return arr
  }, [])

  const years = useMemo(() => {
    const m = new Map<string, number>()
    months.forEach((mo) => {
      m.set(mo.year, (m.get(mo.year) || 0) + 1)
    })
    return Array.from(m.entries())
  }, [months])

  return (
    <div className="border-b border-border flex">
      <div className="w-[360px] flex-shrink-0 px-3 py-2 text-mini font-semibold border-r border-border flex items-center justify-between bg-background">
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-primary" />
          <span>Cấu trúc WBS</span>
          <span className="text-[10px] text-muted-foreground font-normal">({countNodes(currentWbs)})</span>
        </div>
        <button
          onClick={onAddRoot}
          className="w-5 h-5 rounded hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          title="Thêm giai đoạn gốc"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 flex">
        {years.map(([year, count]) => (
          <div key={year} style={{ flex: count }} className="border-r border-border last:border-r-0">
            <div className="text-[10px] text-muted-foreground text-center py-0.5 border-b border-border/60 font-medium">
              {year}
            </div>
            <div className="flex">
              {months.filter((m) => m.year === year).map((m, i) => (
                <div key={i} className="flex-1 text-[10px] text-muted-foreground text-center py-1 text-mono-num tabular-nums border-r border-border/40 last:border-r-0">
                  {m.label}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
