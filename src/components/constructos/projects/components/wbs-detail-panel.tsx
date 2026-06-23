import { useMemo } from 'react'
import { GitBranch, Calendar, User, AlertCircle, X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '../../ui-bits'
import { type WBNode, type ProjectStatus, fmtDate, daysUntil } from '../../data'
import { cn } from '@/lib/utils'

const USERS_MAP: Record<string, string> = {
  u3: 'Lê Hoàng Cường',
  u4: 'Phạm Minh Dũng',
  u5: 'Hoàng Thị Em',
  u7: 'Đặng Thị Giang',
  u8: 'Bùi Hoàng Hải',
}

function findWbsNode(nodes: WBNode[], id: string): WBNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findWbsNode(node.children, id)
      if (found) return found
    }
  }
  return undefined
}

export function WBSDetailPanel({
  wbsId,
  currentWbs,
  onClose,
  onAddChild,
}: {
  wbsId: string
  currentWbs: WBNode[]
  onClose: () => void
  onAddChild: (node: WBNode) => void
}) {
  const node = useMemo(() => findWbsNode(currentWbs, wbsId), [wbsId, currentWbs])

  if (!node) return null

  const status: ProjectStatus = node.progress === 100 ? 'completed' : node.isCritical ? 'at_risk' : 'on_track'

  return (
    <aside className="w-[300px] flex-shrink-0 border-l border-border bg-background flex flex-col">
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <span className="text-[11px] font-mono text-muted-foreground">{node.id}</span>
        <span className={cn(
          'text-[11px] px-1.5 py-0.5 rounded border font-medium',
          node.type === 'phase' && 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
          node.type === 'item' && 'bg-info/10 text-info border-info/20',
          node.type === 'task' && 'bg-muted text-muted-foreground border-border',
        )}>
          {node.type === 'phase' ? 'Giai đoạn' : node.type === 'item' ? 'Hạng mục' : 'Công việc'}
        </span>
        {node.isCritical && (
          <span className="text-[11px] px-1.5 py-0.5 rounded bg-danger/10 text-danger border border-danger/20 font-medium inline-flex items-center gap-0.5">
            <GitBranch className="w-2.5 h-2.5" />
            Đường găng
          </span>
        )}
        <button
          onClick={onClose}
          className="ml-auto w-5.5 h-5.5 rounded hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          title="Đóng chi tiết"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <h3 className="text-smol font-semibold">{node.name}</h3>

        {node.type !== 'task' && (
          <Button
            size="sm"
            variant="outline"
            className="w-full btn-compact"
            onClick={() => onAddChild(node)}
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Thêm công việc con
          </Button>
        )}

        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-muted-foreground">Tiến độ</span>
            <span className="text-mini font-medium text-mono-num tabular-nums">{node.progress}%</span>
          </div>
          <ProgressBar value={node.progress} status={status} />
        </div>

        <div className="space-y-2 text-mini">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> Bắt đầu</span>
            <span className="text-mono-num">{fmtDate(node.startDate)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground inline-flex items-center gap-1"><Calendar className="w-3 h-3" /> Kết thúc</span>
            <span className="text-mono-num">{fmtDate(node.endDate)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground inline-flex items-center gap-1"><User className="w-3 h-3" /> Người phụ trách</span>
            <span>{node.assigneeId ? USERS_MAP[node.assigneeId] : '—'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground inline-flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Còn lại</span>
            <span className={cn('text-mono-num font-medium', daysUntil(node.endDate) < 0 ? 'text-danger' : '')}>
              {daysUntil(node.endDate) < 0 ? `Quá hạn ${Math.abs(daysUntil(node.endDate))} ngày` : `${daysUntil(node.endDate)} ngày`}
            </span>
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Phụ thuộc</div>
          <div className="rounded-md border border-border p-2 text-mini text-muted-foreground bg-muted/30">
            FS · w3.3 (Tầng 3–10 tháp A) — lag 0 ngày
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Liên kết</div>
          <div className="space-y-1 text-mini">
            <button className="w-full text-left px-2 py-1 rounded hover:bg-accent flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-info" />
              5 công việc liên quan
            </button>
            <button className="w-full text-left px-2 py-1 rounded hover:bg-accent flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-warning" />
              8 tài liệu
            </button>
            <button className="w-full text-left px-2 py-1 rounded hover:bg-accent flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-success" />
              2 cột mốc thanh toán
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
