import { CheckCircle2, X, FileCheck, Download, History } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PaymentStatusBadge, ProgressBar } from '../../ui-bits'
import { vnd, fmtDate, fmtDateTime, type PaymentMilestone } from '../../data'

export function MilestoneDetailPanel({
  milestone,
  onClose,
}: {
  milestone: PaymentMilestone
  onClose: () => void
}) {
  return (
    <aside className="w-[340px] flex-shrink-0 border-l border-border bg-background flex flex-col">
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <span className="text-[11px] font-mono text-muted-foreground">{milestone.id.toUpperCase()}</span>
        <PaymentStatusBadge status={milestone.status} />
        <button onClick={onClose} className="ml-auto w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3">
          <h3 className="text-smol font-semibold">{milestone.name}</h3>

          <div>
            <div className="text-[11px] text-muted-foreground mb-1">Điều kiện kích hoạt</div>
            <div className="rounded-md border border-border p-2.5 bg-muted/30 text-mini">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-muted-foreground">% hoàn thành tối thiểu</span>
                <span className="text-mono-num font-medium tabular-nums">{milestone.conditionPct}%</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">% hoàn thành thực tế</span>
                <span className="text-mono-num font-medium tabular-nums">{milestone.currentPct}%</span>
              </div>
              <ProgressBar value={milestone.currentPct} />
              <div className="mt-2 text-[11px] text-success flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Đã đạt điều kiện kích hoạt
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] text-muted-foreground mb-1">Giá trị mốc thanh toán</div>
            <div className="text-mono-num text-lg font-semibold tabular-nums">{vnd(milestone.amount)}</div>
          </div>

          <div className="space-y-2 text-mini">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Ngày dự kiến</span>
              <span className="text-mono-num">{fmtDate(milestone.expectedDate)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Hạng mục WBS</span>
              <span className="truncate ml-2 text-right">{milestone.wbsName}</span>
            </div>
          </div>

          {milestone.acceptanceDossier && (
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
                <FileCheck className="w-2.5 h-2.5" /> Hồ sơ nghiệm thu
              </div>
              <div className="space-y-1">
                {['Biên bản nghiệm thu — PCCC Tầng hầm.pdf', 'Biên bản nghiệm thu — BT Móng.pdf', 'Hình ảnh hiện trường (8).zip'].map((f) => (
                  <div key={f} className="flex items-center gap-2 p-1.5 rounded hover:bg-accent/50 text-mini">
                    <FileCheck className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    <span className="flex-1 truncate">{f}</span>
                    <button className="text-muted-foreground hover:text-foreground">
                      <Download className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
              <History className="w-2.5 h-2.5" /> Lịch sử quy trình
            </div>
            <div className="space-y-1.5">
              {milestone.history.length === 0 ? (
                <div className="text-mini text-muted-foreground italic">Chưa có hoạt động</div>
              ) : milestone.history.map((h, i) => (
                <div key={i} className="flex items-start gap-2 text-mini">
                  <span className="mt-1 w-1 h-1 rounded-full bg-muted-foreground/50 flex-shrink-0" />
                  <div className="flex-1">
                    <div><span className="font-medium">{h.actor}</span> · {h.action}</div>
                    <div className="text-[10px] text-muted-foreground/70 text-mono-num">{fmtDateTime(h.at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  )
}
