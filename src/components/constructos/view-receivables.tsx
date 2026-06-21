'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Receipt,
  Plus,
  Download,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  X,
} from 'lucide-react'
import {
  INVOICES,
  PROJECTS,
  vnd,
  vndCompact,
  fmtDate,
  AGING_LABELS,
  type Invoice,
  type ReceivableStatus,
} from './data'
import { AgingBadge } from './ui-bits'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'

const AGING_BUCKETS: { key: ReceivableStatus; label: string; color: string }[] = [
  { key: 'not_due', label: 'Chưa đến hạn', color: 'text-muted-foreground' },
  { key: 'overdue_1_30', label: '1–30 ngày', color: 'text-warning' },
  { key: 'overdue_31_60', label: '31–60 ngày', color: 'text-warning' },
  { key: 'overdue_61_90', label: '61–90 ngày', color: 'text-danger' },
  { key: 'overdue_90_plus', label: '> 90 ngày', color: 'text-danger' },
]

export function ReceivablesView() {
  const [tab, setTab] = useState('ar')

  const ar = INVOICES.filter((i) => i.kind === 'receivable')
  const ap = INVOICES.filter((i) => i.kind === 'payable')

  const arAging = useMemo(() => {
    const buckets: Record<ReceivableStatus, { count: number; amount: number; outstanding: number }> = {
      not_due: { count: 0, amount: 0, outstanding: 0 },
      overdue_1_30: { count: 0, amount: 0, outstanding: 0 },
      overdue_31_60: { count: 0, amount: 0, outstanding: 0 },
      overdue_61_90: { count: 0, amount: 0, outstanding: 0 },
      overdue_90_plus: { count: 0, amount: 0, outstanding: 0 },
    }
    ar.forEach((i) => {
      buckets[i.status].count++
      buckets[i.status].amount += i.total
      buckets[i.status].outstanding += i.total - i.paidAmount
    })
    return buckets
  }, [ar])

  const apAging = useMemo(() => {
    const buckets: Record<ReceivableStatus, { count: number; amount: number; outstanding: number }> = {
      not_due: { count: 0, amount: 0, outstanding: 0 },
      overdue_1_30: { count: 0, amount: 0, outstanding: 0 },
      overdue_31_60: { count: 0, amount: 0, outstanding: 0 },
      overdue_61_90: { count: 0, amount: 0, outstanding: 0 },
      overdue_90_plus: { count: 0, amount: 0, outstanding: 0 },
    }
    ap.forEach((i) => {
      buckets[i.status].count++
      buckets[i.status].amount += i.total
      buckets[i.status].outstanding += i.total - i.paidAmount
    })
    return buckets
  }, [ap])

  const totalAROutstanding = ar.reduce((s, i) => s + (i.total - i.paidAmount), 0)
  const totalAPOutstanding = ap.reduce((s, i) => s + (i.total - i.paidAmount), 0)
  const totalAROverdue = ar.filter((i) => i.status !== 'not_due').reduce((s, i) => s + (i.total - i.paidAmount), 0)
  const totalAPOverdue = ap.filter((i) => i.status !== 'not_due').reduce((s, i) => s + (i.total - i.paidAmount), 0)

  // Partner ledger — compute directly (React Compiler handles memoization)
  const partnerLedger = (() => {
    const map = new Map<string, { partner: string; type: string; opening: number; increase: number; decrease: number; closing: number }>()
    ;[...ar, ...ap].forEach((i) => {
      const key = i.partnerName
      if (!map.has(key)) {
        map.set(key, {
          partner: i.partnerName,
          type: i.partnerType === 'owner' ? 'Chủ đầu tư' : i.partnerType === 'subcontractor' ? 'Nhà thầu phụ' : 'Nhà cung cấp',
          opening: 0,
          increase: 0,
          decrease: 0,
          closing: 0,
        })
      }
      const e = map.get(key)!
      e.increase += i.total
      e.decrease += i.paidAmount
      e.closing += i.total - i.paidAmount
    })
    return Array.from(map.values())
  })()

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
        <h1 className="text-base font-semibold">Công nợ & Hóa đơn</h1>
        <span className="text-mini text-muted-foreground">· AR/AP · VAT 0/5/8/10%</span>
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="btn-compact">
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất sổ</span>
          </Button>
          <Button size="sm" className="btn-compact">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tạo hóa đơn</span>
          </Button>
        </div>
      </div>

      {/* KPI */}
      <div className="border-b border-border p-4 grid grid-cols-2 lg:grid-cols-4 gap-3 bg-muted/20">
        <KpiCard
          label="Phải thu (AR) — dư nợ"
          value={vndCompact(totalAROutstanding)}
          sub={`${ar.length} hóa đơn · CĐT`}
          icon={<ArrowDownLeft className="w-3.5 h-3.5" />}
          tone="success"
        />
        <KpiCard
          label="Phải thu quá hạn"
          value={vndCompact(totalAROverdue)}
          sub={`${ar.filter((i) => i.status !== 'not_due').length} hóa đơn`}
          icon={<AlertTriangle className="w-3.5 h-3.5" />}
          tone="danger"
        />
        <KpiCard
          label="Phải trả (AP) — dư nợ"
          value={vndCompact(totalAPOutstanding)}
          sub={`${ap.length} hóa đơn · Thầu phụ & NCC`}
          icon={<ArrowUpRight className="w-3.5 h-3.5" />}
          tone="warning"
        />
        <KpiCard
          label="Phải trả quá hạn"
          value={vndCompact(totalAPOverdue)}
          sub={`${ap.filter((i) => i.status !== 'not_due').length} hóa đơn`}
          icon={<AlertTriangle className="w-3.5 h-3.5" />}
          tone="danger"
        />
      </div>

      {/* Aging buckets */}
      <div className="border-b border-border p-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
        <AgingChart title="Tuổi nợ phải thu (AR)" data={arAging} />
        <AgingChart title="Tuổi nợ phải trả (AP)" data={apAging} />
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={tab} onValueChange={setTab} className="h-full flex flex-col">
          <div className="px-4 pt-2 border-b border-border">
            <TabsList className="bg-transparent h-9 p-0">
              <TabsTrigger value="ar" className="text-mini">Phải thu (AR) — {ar.length}</TabsTrigger>
              <TabsTrigger value="ap" className="text-mini">Phải trả (AP) — {ap.length}</TabsTrigger>
              <TabsTrigger value="ledger" className="text-mini">Sổ công nợ theo đối tác</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="ar" className="flex-1 mt-0 overflow-hidden flex flex-col">
            <InvoiceTable invoices={ar} kind="receivable" />
          </TabsContent>
          <TabsContent value="ap" className="flex-1 mt-0 overflow-hidden flex flex-col">
            <InvoiceTable invoices={ap} kind="payable" />
          </TabsContent>

          <TabsContent value="ledger" className="flex-1 mt-0 overflow-hidden flex flex-col">
            <ScrollArea className="flex-1">
              <div className="p-4">
                <div className="grid grid-cols-[2fr_120px_140px_140px_140px_140px] gap-3 px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-medium border-b border-border">
                  <span>Đối tác</span>
                  <span>Loại</span>
                  <span className="text-right">Số dư đầu kỳ</span>
                  <span className="text-right">Phát sinh tăng</span>
                  <span className="text-right">Phát sinh giảm</span>
                  <span className="text-right">Số dư cuối kỳ</span>
                </div>
                <div className="divide-y divide-border">
                  {partnerLedger.map((p) => (
                    <div key={p.partner} className="grid grid-cols-[2fr_120px_140px_140px_140px_140px] gap-3 px-3 py-2 text-mini row-hover items-center">
                      <div className="font-medium truncate">{p.partner}</div>
                      <div className="text-[11px] text-muted-foreground">{p.type}</div>
                      <div className="text-right text-mono-num tabular-nums text-muted-foreground">{vnd(p.opening)}</div>
                      <div className="text-right text-mono-num tabular-nums text-warning">{vnd(p.increase)}</div>
                      <div className="text-right text-mono-num tabular-nums text-success">{vnd(p.decrease)}</div>
                      <div className="text-right text-mono-num tabular-nums font-semibold">{vnd(p.closing)}</div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-[2fr_120px_140px_140px_140px_140px] gap-3 px-3 py-2 text-mini border-t-2 border-border mt-1 font-semibold">
                  <div>Tổng cộng</div>
                  <div></div>
                  <div className="text-right text-mono-num tabular-nums">{vnd(0)}</div>
                  <div className="text-right text-mono-num tabular-nums text-warning">{vnd(partnerLedger.reduce((s, p) => s + p.increase, 0))}</div>
                  <div className="text-right text-mono-num tabular-nums text-success">{vnd(partnerLedger.reduce((s, p) => s + p.decrease, 0))}</div>
                  <div className="text-right text-mono-num tabular-nums">{vnd(partnerLedger.reduce((s, p) => s + p.closing, 0))}</div>
                </div>
                <div className="mt-3 text-[11px] text-muted-foreground">
                  Công thức bảo toàn: <span className="text-mono-num">Số dư cuối = Số dư đầu + Tăng − Giảm</span>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function KpiCard({
  label,
  value,
  sub,
  icon,
  tone,
}: {
  label: string
  value: string
  sub: string
  icon: React.ReactNode
  tone: 'info' | 'success' | 'warning' | 'danger'
}) {
  const toneBg = {
    info: 'bg-info/10 text-info',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  }[tone]
  return (
    <Card className="p-3">
      <div className="flex items-start justify-between mb-2">
        <div className={cn('w-7 h-7 rounded-md flex items-center justify-center', toneBg)}>{icon}</div>
      </div>
      <div className="text-mono-num text-lg font-semibold tabular-nums tracking-tight">{value}</div>
      <div className="text-mini font-medium mt-0.5">{label}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{sub}</div>
    </Card>
  )
}

function AgingChart({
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

function InvoiceTable({ invoices, kind }: { invoices: Invoice[]; kind: 'receivable' | 'payable' }) {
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

function InvoiceDetailPanel({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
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
              <span className={cn('text-mono-num tabular-nums', outstanding > 0 && invoice.status !== 'not_due' ? 'text-danger' : '')}>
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
