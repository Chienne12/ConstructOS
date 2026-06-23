'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Wallet,
  Plus,
  Download,
  CheckCircle2,
  FileCheck,
  Upload,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

import {
  PAYMENTS,
  PROJECTS,
  vnd,
  vndCompact,
  fmtDate,
  fmtDateTime,
  type PaymentMilestone,
} from '../data'

import { PaymentStatusBadge } from '../ui-bits'
import { SummaryCard } from './components/summary-card'
import { MilestoneDetailPanel } from './components/milestone-detail-panel'

export function PaymentsView() {
  const [selectedProject, setSelectedProject] = useState(PROJECTS[0].id)
  const [selectedMilestone, setSelectedMilestone] = useState<PaymentMilestone | null>(PAYMENTS[3])
  const [tab, setTab] = useState('milestones')

  const project = PROJECTS.find((p) => p.id === selectedProject)!
  const milestones = PAYMENTS.filter((m) => m.projectId === selectedProject)

  const totalMilestones = milestones.reduce((s, m) => s + m.amount, 0)
  const paidAmount = milestones.filter((m) => m.status === 'paid').reduce((s, m) => s + m.amount, 0)
  const pendingAmount = milestones.filter((m) => m.status === 'approved' || m.status === 'requested').reduce((s, m) => s + m.amount, 0)
  const mismatch = totalMilestones - project.contractValue
  const completionPct = (paidAmount / project.contractValue) * 100

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
        <h1 className="text-base font-semibold">Thanh toán & Nghiệm thu</h1>
        <div className="flex items-center gap-1.5">
          {PROJECTS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProject(p.id)}
              className={cn(
                'btn-compact inline-flex items-center gap-1.5 px-2 rounded border text-mini',
                selectedProject === p.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background text-muted-foreground border-border hover:bg-accent',
              )}
            >
              <span className="truncate max-w-[120px]">{p.name.split('—')[0].trim()}</span>
            </button>
          ))}
        </div>
        <Button size="sm" className="btn-compact ml-auto">
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tạo cột mốc</span>
        </Button>
      </div>

      {/* Summary cards */}
      <div className="border-b border-border p-4 grid grid-cols-2 lg:grid-cols-5 gap-3 bg-muted/20">
        <SummaryCard
          label="Giá trị hợp đồng"
          value={vndCompact(project.contractValue)}
          sub={vnd(project.contractValue)}
          tone="info"
        />
        <SummaryCard
          label="Tổng giá trị mốc"
          value={vndCompact(totalMilestones)}
          sub={`${milestones.length} mốc`}
          tone={Math.abs(mismatch) > 1000 ? 'warning' : 'success'}
        />
        <SummaryCard
          label="Đã thanh toán"
          value={vndCompact(paidAmount)}
          sub={`${completionPct.toFixed(1)}% HĐ`}
          tone="success"
        />
        <SummaryCard
          label="Đang chờ"
          value={vndCompact(pendingAmount)}
          sub="duyệt & thanh toán"
          tone="warning"
        />
        <SummaryCard
          label="Chênh lệch vs HĐ"
          value={`${mismatch > 0 ? '+' : ''}${vndCompact(mismatch)}`}
          sub={Math.abs(mismatch) > 1000 ? '⚠ Mốc ≠ Hợp đồng' : 'Đối chiếu OK'}
          tone={Math.abs(mismatch) > 1000 ? 'danger' : 'success'}
        />
      </div>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0">
          <Tabs value={tab} onValueChange={setTab} className="flex-1 flex flex-col">
            <div className="px-4 pt-2 border-b border-border">
              <TabsList className="bg-transparent h-9 p-0">
                <TabsTrigger value="milestones" className="text-mini">Cột mốc thanh toán</TabsTrigger>
                <TabsTrigger value="acceptance" className="text-mini">Yêu cầu nghiệm thu</TabsTrigger>
                <TabsTrigger value="history" className="text-mini">Lịch sử</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="milestones" className="flex-1 mt-0 overflow-hidden flex flex-col">
              <ScrollArea className="flex-1">
                <div className="px-4 py-2 border-b border-border grid grid-cols-[1fr_2fr_80px_140px_120px_120px] gap-3 text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
                  <span>Cột mốc</span>
                  <span>Hạng mục WBS</span>
                  <span className="text-right">ĐK %</span>
                  <span>Giá trị (VND)</span>
                  <span>Ngày dự kiến</span>
                  <span>Trạng thái</span>
                </div>
                <div className="divide-y divide-border">
                  {milestones.map((m) => {
                    const isSel = selectedMilestone?.id === m.id
                    return (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMilestone(m)}
                        className={cn(
                          'w-full text-left px-4 py-2.5 grid grid-cols-[1fr_2fr_80px_140px_120px_120px] gap-3 items-center text-mini row-hover',
                          isSel && 'bg-primary/5 ring-inset-card',
                        )}
                      >
                        <div>
                          <div className="font-medium truncate">{m.name}</div>
                          <div className="text-[11px] text-muted-foreground">{m.id.toUpperCase()}</div>
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">{m.wbsName}</div>
                        <div className="text-right">
                          <div className="text-mono-num font-medium tabular-nums">{m.currentPct}%</div>
                          <div className="text-[10px] text-muted-foreground">/ {m.conditionPct}%</div>
                        </div>
                        <div className="text-mono-num tabular-nums">{vnd(m.amount)}</div>
                        <div className="text-mono-num text-[11px]">{fmtDate(m.expectedDate)}</div>
                        <div><PaymentStatusBadge status={m.status} /></div>
                      </button>
                    )
                  })}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="acceptance" className="flex-1 mt-0 overflow-hidden flex flex-col">
              <ScrollArea className="flex-1">
                <div className="p-4 space-y-2">
                  {milestones.filter((m) => m.status === 'requested' || m.status === 'approved').map((m) => (
                    <Card key={m.id} className="p-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-md bg-warning/10 text-warning flex items-center justify-center flex-shrink-0">
                          <FileCheck className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-smol font-medium">{m.name}</span>
                            <PaymentStatusBadge status={m.status} />
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">{m.wbsName} · {vnd(m.amount)}</div>
                          {m.acceptanceDossier && (
                            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                              <Upload className="w-3 h-3" />
                              <span>Hồ sơ nghiệm thu: 3 biên bản + 8 hình ảnh</span>
                            </div>
                          )}
                          <div className="mt-2 flex items-center gap-2">
                            {m.status === 'requested' && (
                              <Button size="sm" className="btn-compact">
                                <CheckCircle2 className="w-3 h-3" />
                                Phê duyệt nghiệm thu
                              </Button>
                            )}
                            {m.status === 'approved' && (
                              <Button size="sm" className="btn-compact">
                                <Wallet className="w-3 h-3" />
                                Xác nhận thanh toán
                              </Button>
                            )}
                            <Button variant="outline" size="sm" className="btn-compact">
                              <Download className="w-3 h-3" />
                              Tải hồ sơ
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                  {milestones.filter((m) => m.status === 'requested' || m.status === 'approved').length === 0 && (
                    <div className="text-center py-12 text-mini text-muted-foreground">
                      <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-success" />
                      Không có yêu cầu nghiệm thu đang chờ xử lý
                    </div>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="history" className="flex-1 mt-0 overflow-hidden flex flex-col">
              <ScrollArea className="flex-1">
                <div className="p-4">
                  <div className="space-y-2">
                    {milestones.flatMap((m) => m.history.map((h, i) => ({ ...h, m, i })))
                      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
                      .map((h) => (
                        <div key={`${h.m.id}-${h.i}`} className="flex items-start gap-2.5 text-mini py-1.5">
                          <span className={cn(
                            'mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0',
                            h.action.includes('Phê duyệt') ? 'bg-success' :
                            h.action.includes('thanh toán') ? 'bg-success' :
                            h.action.includes('Yêu cầu') ? 'bg-warning' :
                            'bg-info',
                          )} />
                          <div className="flex-1">
                            <span className="text-foreground">{h.actor}</span>
                            <span className="text-muted-foreground"> · {h.action}</span>
                            <span className="text-muted-foreground"> · {h.m.name}</span>
                            <div className="text-[10px] text-muted-foreground/70 text-mono-num">{fmtDateTime(h.at)}</div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>

        {/* Detail panel */}
        {selectedMilestone && (
          <MilestoneDetailPanel milestone={selectedMilestone} onClose={() => setSelectedMilestone(null)} />
        )}
      </div>
    </div>
  )
}
