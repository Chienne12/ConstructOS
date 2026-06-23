'use client'

import { useMemo, useState } from 'react'
import {
  Download,
  Plus,
  ArrowDownLeft,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'

import {
  INVOICES,
  vnd,
  vndCompact,
  type ReceivableStatus,
} from '../data'

import { KpiCard } from './components/kpi-card'
import { AgingChart } from './components/aging-chart'
import { InvoiceTable } from './components/invoice-table'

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

  // Partner ledger — compute directly
  const partnerLedger = useMemo(() => {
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
  }, [ar, ap])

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
