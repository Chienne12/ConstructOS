'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Plus,
  Download,
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  Receipt,
} from 'lucide-react'
import {
  BUDGETS,
  PROJECTS,
  COST_CATEGORY_LABELS,
  vnd,
  vndCompact,
  fmtDate,
  type CostCategory,
  type BudgetRow,
} from './data'
import { CategoryPill, Variance, ProgressBar } from './ui-bits'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'

const CATEGORIES: CostCategory[] = ['materials', 'labor', 'equipment', 'subcontract', 'overhead']

export function CostingView() {
  const [selectedProject, setSelectedProject] = useState(PROJECTS[0].id)
  const [tab, setTab] = useState('budget')

  const project = PROJECTS.find((p) => p.id === selectedProject)!

  // Aggregate by WBS
  const byWbs = useMemo(() => {
    const map = new Map<string, { wbsName: string; budget: number; actual: number; categories: Record<CostCategory, { budget: number; actual: number }> }>()
    BUDGETS.forEach((b) => {
      if (!map.has(b.wbsId)) {
        map.set(b.wbsId, {
          wbsName: b.wbsName,
          budget: 0,
          actual: 0,
          categories: {
            materials: { budget: 0, actual: 0 },
            labor: { budget: 0, actual: 0 },
            equipment: { budget: 0, actual: 0 },
            subcontract: { budget: 0, actual: 0 },
            overhead: { budget: 0, actual: 0 },
          },
        })
      }
      const e = map.get(b.wbsId)!
      e.budget += b.budget
      e.actual += b.actual
      e.categories[b.category].budget += b.budget
      e.categories[b.category].actual += b.actual
    })
    return Array.from(map.entries())
  }, [])

  const totals = useMemo(() => {
    const budget = BUDGETS.reduce((s, b) => s + b.budget, 0)
    const actual = BUDGETS.reduce((s, b) => s + b.actual, 0)
    return { budget, actual, variance: budget - actual }
  }, [])

  // By category totals
  const byCategory = useMemo(() => {
    const map: Record<CostCategory, { budget: number; actual: number }> = {
      materials: { budget: 0, actual: 0 },
      labor: { budget: 0, actual: 0 },
      equipment: { budget: 0, actual: 0 },
      subcontract: { budget: 0, actual: 0 },
      overhead: { budget: 0, actual: 0 },
    }
    BUDGETS.forEach((b) => {
      map[b.category].budget += b.budget
      map[b.category].actual += b.actual
    })
    return map
  }, [])

  // Alerts: rows where actual > budget
  const alerts = BUDGETS.filter((b) => b.actual > b.budget)

  // P&L mock
  const revenue = 218_250_000_000 // = sum of paid + approved milestones
  const expense = totals.actual
  const profit = revenue - expense
  const margin = (profit / revenue) * 100

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
        <h1 className="text-base font-semibold">Hạch toán & Chi phí dự án</h1>
        <span className="text-mini text-muted-foreground">· Kế toán quản trị (không phải KT kép / KT thuế)</span>
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="outline" size="sm" className="btn-compact">
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Xuất báo cáo</span>
          </Button>
          <Button size="sm" className="btn-compact">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Phiếu chi</span>
          </Button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="border-b border-border p-4 grid grid-cols-2 lg:grid-cols-5 gap-3 bg-muted/20">
        <KpiCard label="Ngân sách (Budget)" value={vndCompact(totals.budget)} sub={vnd(totals.budget)} icon={<Wallet className="w-3.5 h-3.5" />} tone="info" />
        <KpiCard label="Chi phí thực tế" value={vndCompact(totals.actual)} sub={vnd(totals.actual)} icon={<ArrowDownRight className="w-3.5 h-3.5" />} tone="warning" />
        <KpiCard
          label="Chênh lệch (Variance)"
          value={`${totals.variance > 0 ? '+' : ''}${vndCompact(totals.variance)}`}
          sub={`${((totals.variance / totals.budget) * 100).toFixed(1)}% ngân sách`}
          icon={totals.variance > 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          tone={totals.variance > 0 ? 'success' : 'danger'}
        />
        <KpiCard
          label="Doanh thu nghiệm thu"
          value={vndCompact(revenue)}
          sub="mốc đã duyệt + đã thanh toán"
          icon={<ArrowUpRight className="w-3.5 h-3.5" />}
          tone="success"
        />
        <KpiCard
          label="Lãi / Lỗ dự án"
          value={`${profit > 0 ? '+' : ''}${vndCompact(profit)}`}
          sub={`Biên ${margin.toFixed(1)}%`}
          icon={<PiggyBank className="w-3.5 h-3.5" />}
          tone={profit > 0 ? 'success' : 'danger'}
        />
      </div>

      {/* Alerts banner */}
      {alerts.length > 0 && (
        <div className="px-4 py-2 border-b border-border bg-danger/5 flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-danger flex-shrink-0" />
          <span className="text-mini text-danger font-medium">
            {alerts.length} khoản mục chi phí vượt ngân sách:
          </span>
          <span className="text-mini text-muted-foreground truncate">
            {alerts.map((a) => `${a.wbsName.split(' — ')[0]} — ${COST_CATEGORY_LABELS[a.category]}`).join(' · ')}
          </span>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={tab} onValueChange={setTab} className="h-full flex flex-col">
          <div className="px-4 pt-2 border-b border-border">
            <TabsList className="bg-transparent h-9 p-0">
              <TabsTrigger value="budget" className="text-mini">Ngân sách vs Thực tế</TabsTrigger>
              <TabsTrigger value="byCategory" className="text-mini">Theo khoản mục</TabsTrigger>
              <TabsTrigger value="costEntries" className="text-mini">Phiếu chi</TabsTrigger>
              <TabsTrigger value="reports" className="text-mini">Báo cáo P&L · Dòng tiền</TabsTrigger>
            </TabsList>
          </div>

          {/* Budget vs Actual by WBS */}
          <TabsContent value="budget" className="flex-1 mt-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4 space-y-3">
                {byWbs.map(([wbsId, data]) => {
                  const pct = (data.actual / data.budget) * 100
                  const isOver = data.actual > data.budget
                  return (
                    <Card key={wbsId} className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="text-smol font-semibold">{data.wbsName}</div>
                          <div className="text-[11px] text-muted-foreground font-mono">{wbsId}</div>
                        </div>
                        <Variance budget={data.budget} actual={data.actual} />
                      </div>
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-1 text-[11px] text-muted-foreground">
                          <span>Đã chi {pct.toFixed(1)}% ngân sách</span>
                          <span className="text-mono-num tabular-nums">{vndCompact(data.actual)} / {vndCompact(data.budget)}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all', isOver ? 'bg-danger' : pct > 80 ? 'bg-warning' : 'bg-success')}
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                          {isOver && (
                            <div className="h-full bg-danger/40 -mt-2 rounded-full" style={{ width: `${Math.min(100, pct - 100)}%` }} />
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-5 gap-2 text-[11px]">
                        {CATEGORIES.map((c) => {
                          const cat = data.categories[c]
                          const catOver = cat.actual > cat.budget
                          return (
                            <div key={c} className="rounded border border-border p-1.5">
                              <div className="text-[10px] text-muted-foreground mb-0.5">{COST_CATEGORY_LABELS[c]}</div>
                              <div className={cn('text-mono-num font-medium tabular-nums', catOver && 'text-danger')}>
                                {vndCompact(cat.actual)}
                              </div>
                              <div className="text-[10px] text-muted-foreground text-mono-num">/ {vndCompact(cat.budget)}</div>
                            </div>
                          )
                        })}
                      </div>
                    </Card>
                  )
                })}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* By category */}
          <TabsContent value="byCategory" className="flex-1 mt-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
                {CATEGORIES.map((c) => {
                  const cat = byCategory[c]
                  const pct = (cat.actual / cat.budget) * 100
                  const isOver = cat.actual > cat.budget
                  return (
                    <Card key={c} className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <CategoryPill category={c} />
                        <Variance budget={cat.budget} actual={cat.actual} />
                      </div>
                      <div className="text-mono-num text-2xl font-semibold tabular-nums">
                        {vndCompact(cat.actual)}
                      </div>
                      <div className="text-mini text-muted-foreground mb-3">
                        trên ngân sách {vndCompact(cat.budget)}
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn('h-full rounded-full', isOver ? 'bg-danger' : pct > 80 ? 'bg-warning' : 'bg-success')}
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                      <div className="mt-2 text-[11px] text-muted-foreground">
                        Đã chi {pct.toFixed(1)}% ngân sách
                      </div>
                    </Card>
                  )
                })}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Cost entries */}
          <TabsContent value="costEntries" className="flex-1 mt-0 overflow-hidden flex flex-col">
            <div className="px-4 py-2 border-b border-border grid grid-cols-[100px_1fr_140px_100px_140px_100px] gap-3 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
              <span>Số phiếu</span>
              <span>Mô tả</span>
              <span>WBS / Khoản mục</span>
              <span className="text-right">Giá trị</span>
              <span>Người lập</span>
              <span className="text-right">Ngày</span>
            </div>
            <ScrollArea className="flex-1">
              <div className="divide-y divide-border">
                {COST_ENTRIES.map((e) => (
                  <div key={e.id} className="px-4 py-2 grid grid-cols-[100px_1fr_140px_100px_140px_100px] gap-3 items-center text-mini row-hover">
                    <span className="text-mono-num text-[11px]">{e.id}</span>
                    <span className="truncate">{e.desc}</span>
                    <div>
                      <div className="text-[11px] truncate">{e.wbsName}</div>
                      <div className="text-[10px] text-muted-foreground">{COST_CATEGORY_LABELS[e.category]}</div>
                    </div>
                    <span className="text-right text-mono-num font-medium tabular-nums">{vnd(e.amount)}</span>
                    <span className="text-[11px] text-muted-foreground truncate">{e.actor}</span>
                    <span className="text-right text-[11px] text-muted-foreground text-mono-num">{fmtDate(e.date)}</span>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* P&L + Cash flow */}
          <TabsContent value="reports" className="flex-1 mt-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-3">
                {/* P&L */}
                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Receipt className="w-4 h-4 text-primary" />
                    <h3 className="text-smol font-semibold">Báo cáo Lãi / Lỗ</h3>
                    <span className="text-[11px] text-muted-foreground ml-auto">{fmtDate('2026-06-21')}</span>
                  </div>
                  <div className="space-y-2 text-mini">
                    <Row label="Doanh thu nghiệm thu (mốc đã duyệt + đã thanh toán)" value={vnd(revenue)} tone="success" bold />
                    <Row label="Chi phí vật tư" value={vnd(byCategory.materials.actual)} tone="danger" />
                    <Row label="Chi phí nhân công" value={vnd(byCategory.labor.actual)} tone="danger" />
                    <Row label="Chi phí máy thi công" value={vnd(byCategory.equipment.actual)} tone="danger" />
                    <Row label="Chi phí thầu phụ" value={vnd(byCategory.subcontract.actual)} tone="danger" />
                    <Row label="Chi phí chung" value={vnd(byCategory.overhead.actual)} tone="danger" />
                    <div className="border-t border-border pt-2 mt-2">
                      <Row label="Tổng chi phí" value={vnd(totals.actual)} tone="danger" bold />
                    </div>
                    <div className="border-t border-border pt-2 mt-2">
                      <Row
                        label="Lãi / Lỗ dự án"
                        value={`${profit > 0 ? '+' : ''}${vnd(profit)}`}
                        tone={profit > 0 ? 'success' : 'danger'}
                        bold
                        big
                      />
                      <div className="text-[11px] text-muted-foreground mt-1">Biên lợi nhuận: {margin.toFixed(1)}%</div>
                    </div>
                  </div>
                </Card>

                {/* Cash flow */}
                <Card className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Wallet className="w-4 h-4 text-primary" />
                    <h3 className="text-smol font-semibold">Báo cáo Dòng tiền</h3>
                    <span className="text-[11px] text-muted-foreground ml-auto">{fmtDate('2026-06-21')}</span>
                  </div>
                  <div className="space-y-2 text-mini">
                    <Row label="Tiền thu từ CĐT (mốc đã thanh toán)" value={vnd(160_050_000_000)} tone="success" bold />
                    <Row label="Tiền chi nhà thầu phụ" value={vnd(byCategory.subcontract.actual + 60_000_000_000)} tone="danger" />
                    <Row label="Tiền chi vật tư" value={vnd(byCategory.materials.actual)} tone="danger" />
                    <Row label="Tiền chi nhân công" value={vnd(byCategory.labor.actual)} tone="danger" />
                    <Row label="Tiền chi máy thi công" value={vnd(byCategory.equipment.actual)} tone="danger" />
                    <Row label="Chi phí chung đã chi" value={vnd(byCategory.overhead.actual)} tone="danger" />
                    <div className="border-t border-border pt-2 mt-2">
                      <Row label="Dòng tiền thuần" value={vnd(11_010_000_000)} tone="success" bold big />
                    </div>
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="text-[11px] text-muted-foreground mb-1.5">Dự kiến thu/chi 30 ngày tới</div>
                      <div className="grid grid-cols-2 gap-2 text-mini">
                        <div className="rounded border border-success/30 bg-success/5 p-2">
                          <div className="text-[10px] text-success">Thu dự kiến</div>
                          <div className="text-mono-num font-semibold text-success tabular-nums">{vndCompact(64_020_000_000)}</div>
                        </div>
                        <div className="rounded border border-danger/30 bg-danger/5 p-2">
                          <div className="text-[10px] text-danger">Chi dự kiến</div>
                          <div className="text-mono-num font-semibold text-danger tabular-nums">{vndCompact(23_112_000_000)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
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

function Row({ label, value, tone, bold, big }: { label: string; value: string; tone: 'success' | 'danger' | 'neutral'; bold?: boolean; big?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={cn('text-muted-foreground', bold && 'text-foreground font-medium')}>{label}</span>
      <span className={cn(
        'text-mono-num tabular-nums',
        tone === 'success' && 'text-success',
        tone === 'danger' && 'text-danger',
        bold && 'font-semibold',
        big && 'text-base',
      )}>
        {value}
      </span>
    </div>
  )
}

// Mock cost entries
const COST_ENTRIES = [
  { id: 'PC-2026-0156', desc: 'Vật tư thép vằn D14 — Hoàng Phát', wbsName: 'Tầng 11–18 (tháp A)', category: 'materials' as CostCategory, amount: 4_250_000_000, actor: 'Vũ Quang Phú', date: '2026-06-18' },
  { id: 'PC-2026-0155', desc: 'Bê tông thương phẩm M300 — Sài Gòn', wbsName: 'Tầng 11–18 (tháp A)', category: 'materials' as CostCategory, amount: 2_180_000_000, actor: 'Vũ Quang Phú', date: '2026-06-17' },
  { id: 'PC-2026-0154', desc: 'Lương thi công tuần 25 — đội tháp A', wbsName: 'Tầng 11–18 (tháp A)', category: 'labor' as CostCategory, amount: 1_850_000_000, actor: 'Vũ Quang Phú', date: '2026-06-16' },
  { id: 'PC-2026-0153', desc: 'Thuê cẩu tháp QTZ-80 — tuần 25', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'equipment' as CostCategory, amount: 420_000_000, actor: 'Vũ Quang Phú', date: '2026-06-15' },
  { id: 'PC-2026-0152', desc: 'Thanh toán đợt 3 thầu phụ MEP', wbsName: 'Hệ thống MEP thô (T1–T18)', category: 'subcontract' as CostCategory, amount: 5_800_000_000, actor: 'Vũ Quang Phú', date: '2026-06-14' },
  { id: 'PC-2026-0151', desc: 'Vật tư ống nước PPR — Tisco', wbsName: 'Hệ thống MEP thô (T1–T18)', category: 'materials' as CostCategory, amount: 980_000_000, actor: 'Vũ Quang Phú', date: '2026-06-13' },
  { id: 'PC-2026-0150', desc: 'Chi phí điện nước hiện trường', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'overhead' as CostCategory, amount: 320_000_000, actor: 'Vũ Quang Phú', date: '2026-06-12' },
  { id: 'PC-2026-0149', desc: 'Vật tư thép vằn D16 — Hòa Phát', wbsName: 'Tầng 11–18 (tháp A)', category: 'materials' as CostCategory, amount: 3_950_000_000, actor: 'Vũ Quang Phú', date: '2026-06-11' },
  { id: 'PC-2026-0148', desc: 'Lương thi công tuần 24 — đội tháp A', wbsName: 'Tầng 11–18 (tháp A)', category: 'labor' as CostCategory, amount: 1_820_000_000, actor: 'Vũ Quang Phú', date: '2026-06-09' },
  { id: 'PC-2026-0147', desc: 'Vật tư ván khuôn thép — Tân Tạo', wbsName: 'Tầng 11–18 (tháp A)', category: 'materials' as CostCategory, amount: 1_640_000_000, actor: 'Vũ Quang Phú', date: '2026-06-08' },
]
