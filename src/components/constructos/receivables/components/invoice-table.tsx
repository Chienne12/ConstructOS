import { useState } from 'react'
import { cn } from '@/lib/utils'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AgingBadge } from '../../ui-bits'
import { vnd, type Invoice } from '../../data'
import { InvoiceDetailPanel } from './invoice-detail-panel'

export function InvoiceTable({
  invoices,
  kind,
}: {
  invoices: Invoice[]
  kind: 'receivable' | 'payable'
}) {
  const [selected, setSelected] = useState<Invoice | null>(null)

  return (
    <div className="flex flex-1 overflow-hidden">
      <ScrollArea className="flex-1">
        <div className="px-4 py-2 grid grid-cols-[110px_1fr_1fr_100px_110px_110px_110px_110px] gap-3 text-[10px] uppercase tracking-wider text-muted-foreground font-medium border-b border-border">
          <span>Số HĐ</span>
          <span>Đối tác</span>
          <span>Dự án</span>
          <span className="text-right">VAT</span>
          <span className="text-right">Tổng (VND)</span>
          <span className="text-right">Đã thu/chi</span>
          <span className="text-right">Còn nợ</span>
          <span>Trạng thái</span>
        </div>
        <div className="divide-y divide-border">
          {invoices.map((i) => {
            const outstanding = i.total - i.paidAmount
            const isSel = selected?.id === i.id
            return (
              <button
                key={i.id}
                onClick={() => setSelected(i)}
                className={cn(
                  'w-full text-left px-4 py-2 grid grid-cols-[110px_1fr_1fr_100px_110px_110px_110px_110px] gap-3 items-center text-mini row-hover',
                  isSel && 'bg-primary/5 ring-inset-card',
                )}
              >
                <span className="text-mono-num text-[11px] tabular-nums">{i.number}</span>
                <div>
                  <div className="font-medium truncate">{i.partnerName}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {i.partnerType === 'owner' ? 'Chủ đầu tư' : i.partnerType === 'subcontractor' ? 'Nhà thầu phụ' : 'Nhà cung cấp'}
                  </div>
                </div>
                <div className="truncate text-[11px] text-muted-foreground">{i.projectName}</div>
                <div className="text-right text-mono-num text-[11px] tabular-nums">{i.vatRate}%</div>
                <div className="text-right text-mono-num font-medium tabular-nums">{vnd(i.total)}</div>
                <div className="text-right text-mono-num text-success tabular-nums">{vnd(i.paidAmount)}</div>
                <div className={cn('text-right text-mono-num tabular-nums font-medium', outstanding > 0 && i.status !== 'not_due' ? 'text-danger' : outstanding > 0 ? 'text-foreground' : 'text-muted-foreground')}>
                  {vnd(outstanding)}
                </div>
                <div><AgingBadge status={i.status} /></div>
              </button>
            )
          })}
        </div>
      </ScrollArea>

      {selected && <InvoiceDetailPanel invoice={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
