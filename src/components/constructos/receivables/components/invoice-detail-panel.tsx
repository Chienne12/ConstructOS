import { Receipt, X } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { AgingBadge } from '../../ui-bits'
import { vnd, fmtDate, type Invoice } from '../../data'

export function InvoiceDetailPanel({
  invoice,
  onClose,
}: {
  invoice: Invoice
  onClose: () => void
}) {
  const outstanding = invoice.total - invoice.paidAmount
  return (
    <aside className="w-[340px] flex-shrink-0 border-l border-border bg-background flex flex-col">
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <Receipt className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-mini font-medium">{invoice.number}</span>
        <AgingBadge status={invoice.status} />
        <button onClick={onClose} className="ml-auto w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3">
          <div>
            <div className="text-[11px] text-muted-foreground mb-1">Đối tác</div>
            <div className="text-smol font-medium">{invoice.partnerName}</div>
            <div className="text-[11px] text-muted-foreground">
              {invoice.partnerType === 'owner' ? 'Chủ đầu tư' : invoice.partnerType === 'subcontractor' ? 'Nhà thầu phụ' : 'Nhà cung cấp'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-mini">
            <Meta label="Dự án">
              <span className="truncate">{invoice.projectName}</span>
            </Meta>
            <Meta label="Loại">
              <span>{invoice.kind === 'receivable' ? 'Phải thu' : 'Phải trả'}</span>
            </Meta>
            <Meta label="Ngày phát hành">
              <span className="text-mono-num">{fmtDate(invoice.issueDate)}</span>
            </Meta>
            <Meta label="Ngày đến hạn">
              <span className="text-mono-num">{fmtDate(invoice.dueDate)}</span>
            </Meta>
          </div>

          {/* Items */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Dòng hàng</div>
            <div className="space-y-1 text-mini">
              {[
                { desc: 'Nghiệm thu phần móng — BT cọc vách tường vây', amount: 60_000_000_000 },
                { desc: 'Nghiệm thu phần móng — BT đài móng T1-T4', amount: 27_300_000_000 },
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-2 p-1.5 rounded border border-border bg-muted/30">
                  <span className="flex-1">{line.desc}</span>
                  <span className="text-mono-num tabular-nums">{vnd(line.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="rounded-md border border-border p-2.5 space-y-1.5 text-mini">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tổng tiền hàng</span>
              <span className="text-mono-num tabular-nums">{vnd(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Thuế GTGT ({invoice.vatRate}%)</span>
              <span className="text-mono-num tabular-nums">{vnd(invoice.vatAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
              <span>Tổng tiền sau thuế</span>
              <span className="text-mono-num tabular-nums">{vnd(invoice.total)}</span>
            </div>
          </div>

          <div className="rounded-md border border-border p-2.5 space-y-1.5 text-mini bg-muted/20">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Đã {invoice.kind === 'receivable' ? 'thu' : 'chi'}</span>
              <span className="text-mono-num tabular-nums text-success">{vnd(invoice.paidAmount)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Còn phải {invoice.kind === 'receivable' ? 'thu' : 'chi'}</span>
              <span className="text-mono-num tabular-nums font-semibold">
                {vnd(outstanding)}
              </span>
            </div>
          </div>

          {outstanding > 0 && (
            <Button className="w-full btn-compact" size="sm">
              {invoice.kind === 'receivable' ? 'Ghi nhận khoản thu' : 'Ghi nhận khoản chi'}
            </Button>
          )}
        </div>
      </ScrollArea>
    </aside>
  )
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground mb-0.5">{label}</div>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  )
}
