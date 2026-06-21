'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  ChevronRight,
  ChevronDown,
  Plus,
  GitBranch,
  AlertCircle,
  Calendar,
  MapPin,
  User,
  Layers,
  X,
  Settings,
  Search,
} from 'lucide-react'
import {
  PROJECTS,
  WBS_P1,
  fmtDate,
  daysUntil,
  type WBNode,
  type ProjectStatus,
  USERS,
  type User as DataUser,
  ROLE_LABELS,
} from './data'
import { ProjectStatusBadge, ProgressBar, Avatar } from './ui-bits'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export function ProjectsView() {
  const [selectedProject, setSelectedProject] = useState(PROJECTS[0].id)
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['w1', 'w2', 'w3']))
  const [selectedWbs, setSelectedWbs] = useState<string | null>('w3.4')
  const [activeUsersPopup, setActiveUsersPopup] = useState<{ nodeName: string; users: DataUser[] } | null>(null)
  const [showProjectMembers, setShowProjectMembers] = useState(false)
  const [memberSearchQuery, setMemberSearchQuery] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [showSettingsPopup, setShowSettingsPopup] = useState(false)
  const [showProjectDropdown, setShowProjectDropdown] = useState(false)
  const [displaySettings, setDisplaySettings] = useState({
    showAvatars: true,
    showCriticalPath: true,
    showTodayLine: true,
  })

  const project = PROJECTS.find((p) => p.id === selectedProject)!

  const projectMembers = useMemo(() => {
    const ids = new Set<string>()
    const pmUser = USERS.find((u) => u.name === project.pm)
    if (pmUser) ids.add(pmUser.id)

    function collect(n: WBNode) {
      if (n.assigneeIds && n.assigneeIds.length > 0) {
        n.assigneeIds.forEach((id) => ids.add(id))
      } else if (n.assigneeId) {
        ids.add(n.assigneeId)
      }
      if (n.children) {
        n.children.forEach(collect)
      }
    }
    WBS_P1.forEach(collect)

    return Array.from(ids)
      .map((id) => USERS.find((u) => u.id === id))
      .filter(Boolean) as DataUser[]
  }, [project])

  const filteredMembers = useMemo(() => {
    return projectMembers.filter((m) =>
      m.name.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      m.title.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      m.role.toLowerCase().includes(memberSearchQuery.toLowerCase())
    )
  }, [projectMembers, memberSearchQuery])

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="h-full flex flex-col">
      {/* Project selector */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-3 flex-wrap">
        <h1 className="text-base font-semibold">Dự án & Tiến độ</h1>
        <div className="relative">
          <button
            onClick={() => setShowProjectDropdown(!showProjectDropdown)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-accent text-mini font-medium shadow-sm hover:shadow transition-all duration-200"
          >
            <span
              className="w-3 h-3 rounded flex-shrink-0 shadow-inner"
              style={{ backgroundColor: project.avatarColor }}
            />
            <span className="truncate max-w-[240px] text-foreground font-semibold">
              {project.name}
            </span>
            <ChevronDown className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform duration-200", showProjectDropdown && "transform rotate-180")} />
          </button>

          {showProjectDropdown && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowProjectDropdown(false)}
              />
              <div className="absolute left-0 mt-2 w-[340px] rounded-xl border border-border/80 bg-popover/95 backdrop-blur-md text-popover-foreground shadow-xl p-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="text-[10px] font-semibold text-muted-foreground/80 px-2.5 py-1.5 mb-1 uppercase tracking-wider">
                  Chọn dự án
                </div>
                <div className="space-y-1">
                  {PROJECTS.map((p) => {
                    const isSelected = p.id === selectedProject
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedProject(p.id)
                          setShowProjectDropdown(false)
                        }}
                        className={cn(
                          "w-full text-left flex items-start gap-3 p-2.5 rounded-lg transition-all duration-150 text-mini relative group",
                          isSelected
                            ? "bg-accent/80 text-foreground font-medium shadow-sm"
                            : "hover:bg-accent/40 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <span
                          className="w-3 h-3 rounded flex-shrink-0 mt-1 shadow-inner"
                          style={{ backgroundColor: p.avatarColor }}
                        />
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-mini block truncate text-foreground group-hover:text-primary transition-colors">
                            {p.name}
                          </span>
                          <span className="text-[11px] text-muted-foreground block mt-0.5 truncate">
                            {p.location}
                          </span>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0 ml-2">
                          <span className="text-[10px] font-bold text-mono-num bg-background border border-border/50 px-1.5 py-0.5 rounded shadow-sm text-foreground">
                            {p.progress}%
                          </span>
                          <span className={cn(
                            "w-2 h-2 rounded-full ring-2 ring-background",
                            p.status === 'on_track' && 'bg-success shadow-[0_0_8px_rgba(34,197,94,0.5)]',
                            p.status === 'at_risk' && 'bg-warning shadow-[0_0_8px_rgba(249,115,22,0.5)]',
                            p.status === 'delayed' && 'bg-danger shadow-[0_0_8px_rgba(239,68,68,0.5)]',
                            p.status === 'completed' && 'bg-muted-foreground',
                          )} />
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5 ml-auto relative">
          <Button size="sm" className="btn-compact">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tạo dự án</span>
          </Button>

          <div className="relative">
            <button
              onClick={() => setShowSettingsPopup(!showSettingsPopup)}
              className="w-7 h-7 rounded border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors"
              title="Cấu hình hiển thị"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            {showSettingsPopup && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowSettingsPopup(false)}
                />
                <div className="absolute right-0 mt-1.5 w-60 rounded-md border border-border bg-popover text-popover-foreground shadow-md p-2.5 z-40 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="text-[11px] font-medium text-muted-foreground px-2 py-1 mb-1.5 uppercase tracking-wider">
                    Cấu hình hiển thị
                  </div>
                  <div className="space-y-1 text-mini">
                    <label className="flex items-center gap-2 px-2 py-1 rounded hover:bg-accent/50 cursor-pointer select-none text-muted-foreground hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={displaySettings.showAvatars}
                        onChange={(e) =>
                          setDisplaySettings((prev) => ({
                            ...prev,
                            showAvatars: e.target.checked,
                          }))
                        }
                        className="rounded border-input text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>Hiển thị người tham gia</span>
                    </label>
                    <label className="flex items-center gap-2 px-2 py-1 rounded hover:bg-accent/50 cursor-pointer select-none text-muted-foreground hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={displaySettings.showCriticalPath}
                        onChange={(e) =>
                          setDisplaySettings((prev) => ({
                            ...prev,
                            showCriticalPath: e.target.checked,
                          }))
                        }
                        className="rounded border-input text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>Hiển thị Đường găng</span>
                    </label>
                    <label className="flex items-center gap-2 px-2 py-1 rounded hover:bg-accent/50 cursor-pointer select-none text-muted-foreground hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={displaySettings.showTodayLine}
                        onChange={(e) =>
                          setDisplaySettings((prev) => ({
                            ...prev,
                            showTodayLine: e.target.checked,
                          }))
                        }
                        className="rounded border-input text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>Đường hôm nay (Today)</span>
                    </label>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Project header card */}
      <div className="border-b border-border px-4 py-3 bg-muted/20">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-8 h-8 rounded-md text-white text-mini font-bold flex items-center justify-center"
                style={{ backgroundColor: project.avatarColor }}
              >
                {project.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 className="text-smol font-semibold">{project.name}</h2>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {project.location}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5"><User className="w-2.5 h-2.5" /> PM: {project.pm}</span>
                </div>
              </div>
              <ProjectStatusBadge status={project.status} className="ml-1" />
              <button
                onClick={() => setShowProjectMembers(true)}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-border bg-background hover:bg-accent text-mini ml-2 transition-colors font-medium text-muted-foreground"
              >
                <div className="flex items-center -space-x-1">
                  {projectMembers.slice(0, 3).map((m) => (
                    <span
                      key={m.id}
                      className="w-4 h-4 rounded-full text-[8px] font-bold text-white flex items-center justify-center ring-1 ring-background"
                      style={{ backgroundColor: m.color }}
                    >
                      {m.initials}
                    </span>
                  ))}
                  {projectMembers.length > 3 && (
                    <span className="w-4 h-4 rounded-full text-[8px] font-bold bg-muted text-muted-foreground flex items-center justify-center ring-1 ring-background">
                      +{projectMembers.length - 3}
                    </span>
                  )}
                </div>
                <span>Thành viên</span>
              </button>
            </div>
            <p className="text-mini text-muted-foreground">{project.description}</p>
          </div>
          <ProjectMeta label="Giai đoạn" value={`${fmtDate(project.startDate)} → ${fmtDate(project.endDate)}`} icon={<Calendar className="w-3 h-3" />} />
          <ProjectMeta label="Giá trị hợp đồng" value={`${(project.contractValue / 1_000_000_000).toFixed(0)} tỷ ₫`} icon={<Layers className="w-3 h-3" />} />
        </div>
      </div>

      {/* Main content: WBS tree + Gantt + detail */}
      <div className="flex-1 flex overflow-hidden">
        {/* Gantt canvas */}
        <div className="flex-1 overflow-hidden flex flex-col min-w-0">
          <GanttHeader />
          <div className="flex-1 overflow-auto">
            <GanttBody
              nodes={WBS_P1}
              expanded={expanded}
              onToggle={toggle}
              selected={selectedWbs}
              onSelect={setSelectedWbs}
              onShowParticipants={(name, users) => setActiveUsersPopup({ nodeName: name, users })}
              displaySettings={displaySettings}
            />
          </div>
        </div>

        {/* Detail panel */}
        {selectedWbs && (
          <WBSDetailPanel wbsId={selectedWbs} onClose={() => setSelectedWbs(null)} />
        )}
      </div>

      {activeUsersPopup && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-card border border-border p-4 rounded-lg shadow-lg max-w-sm w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
              <div>
                <h3 className="text-sm font-semibold">Người tham gia</h3>
                <p className="text-[11px] text-muted-foreground truncate max-w-[280px]">
                  {activeUsersPopup.nodeName}
                </p>
              </div>
              <button
                onClick={() => setActiveUsersPopup(null)}
                className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {activeUsersPopup.users.map((u) => (
                <div key={u.id} className="flex items-center gap-2.5 px-1 py-0.5">
                  <Avatar initials={u.initials} color={u.color} size={28} />
                  <div>
                    <div className="text-mini font-medium">{u.name}</div>
                    <div className="text-[10px] text-muted-foreground">{u.title}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-2 border-t border-border flex justify-end">
              <Button size="sm" onClick={() => setActiveUsersPopup(null)}>
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {showProjectMembers && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-card border border-border p-4 rounded-lg shadow-lg max-w-sm w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[80vh]">
            <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
              <div>
                <h3 className="text-sm font-semibold">Thành viên dự án</h3>
                <p className="text-[11px] text-muted-foreground truncate max-w-[280px]">
                  {project.name} · {projectMembers.length} thành viên
                </p>
              </div>
              <button
                onClick={() => {
                  setShowProjectMembers(false)
                  setMemberSearchQuery('')
                }}
                className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="mb-3">
              <input
                type="text"
                placeholder="Tìm kiếm thành viên, vai trò..."
                value={memberSearchQuery}
                onChange={(e) => setMemberSearchQuery(e.target.value)}
                className="w-full h-8 px-2.5 text-mini rounded border border-input bg-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            {/* User List */}
            <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between px-1 py-1 border-b border-border/10 last:border-b-0">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={u.initials} color={u.color} size={28} />
                      <div>
                        <div className="text-mini font-medium">{u.name}</div>
                        <div className="text-[10px] text-muted-foreground">{u.title}</div>
                      </div>
                    </div>
                    {/* Role Label badge */}
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 whitespace-nowrap">
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center text-mini text-muted-foreground py-6">
                  Không tìm thấy thành viên phù hợp
                </div>
              )}
            </div>

            <div className="mt-4 pt-2 border-t border-border flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  setShowProjectMembers(false)
                  setMemberSearchQuery('')
                }}
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ProjectMeta({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground flex items-center gap-1">{icon} {label}</div>
      <div className="text-mini font-medium text-mono-num mt-0.5">{value}</div>
    </div>
  )
}

// ============================================================================
// WBS TREE NODE
// ============================================================================



// ============================================================================
// GANTT — header with month columns
// ============================================================================

function GanttHeader() {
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
  // Group by year
  const years = useMemo(() => {
    const m = new Map<string, number>()
    months.forEach((mo) => {
      m.set(mo.year, (m.get(mo.year) || 0) + 1)
    })
    return Array.from(m.entries())
  }, [months])

  return (
    <div className="border-b border-border flex">
      <div className="w-[360px] flex-shrink-0 px-3 py-2 text-mini font-semibold border-r border-border flex items-center gap-1.5 bg-background">
        <Layers className="w-3.5 h-3.5 text-primary" />
        <span>Cấu trúc WBS</span>
        <span className="text-[10px] text-muted-foreground font-normal">({countNodes(WBS_P1)})</span>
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

function GanttBody({
  nodes,
  expanded,
  selected,
  onSelect,
  onToggle,
  onShowParticipants,
  displaySettings,
}: {
  nodes: WBNode[]
  expanded: Set<string>
  selected: string | null
  onSelect: (id: string) => void
  onToggle: (id: string) => void
  onShowParticipants: (name: string, users: DataUser[]) => void
  displaySettings: { showAvatars: boolean; showCriticalPath: boolean; showTodayLine: boolean }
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
        />
      ))}
    </div>
  )
}

function GanttRow({
  node,
  level,
  startMs,
  totalMs,
  selected,
  onSelect,
  expanded,
  onToggle,
  onShowParticipants,
  displaySettings,
}: {
  node: WBNode
  level: number
  startMs: number
  totalMs: number
  selected: boolean
  onSelect: (id: string) => void
  expanded: Set<string>
  onToggle: (id: string) => void
  onShowParticipants: (name: string, users: DataUser[]) => void
  displaySettings: { showAvatars: boolean; showCriticalPath: boolean; showTodayLine: boolean }
}) {
  const left = ((new Date(node.startDate).getTime() - startMs) / totalMs) * 100
  const width = ((new Date(node.endDate).getTime() - new Date(node.startDate).getTime()) / totalMs) * 100
  const isCritical = node.isCritical && displaySettings.showCriticalPath
  const isPhase = node.type === 'phase'

  const barColor = node.progress === 100 ? 'bg-success' :
    isCritical ? 'bg-danger' :
      isPhase ? 'bg-info' : 'bg-info/70'
  const progressColor = node.progress === 100 ? 'bg-success' : isCritical ? 'bg-danger/80' : 'bg-info/80'

  const hasChildren = !!node.children?.length
  const isOpen = expanded.has(node.id)

  const nodeUsers = useMemo(() => {
    const ids = new Set<string>()
    function collect(n: WBNode) {
      if (n.assigneeIds && n.assigneeIds.length > 0) {
        n.assigneeIds.forEach((id) => ids.add(id))
      } else if (n.assigneeId) {
        ids.add(n.assigneeId)
      }
      if (n.children) {
        n.children.forEach(collect)
      }
    }
    collect(node)
    return Array.from(ids)
      .map((id) => USERS.find((u) => u.id === id))
      .filter(Boolean) as DataUser[]
  }, [node])

  return (
    <div className="flex border-b border-border/40 hover:bg-accent/30 row-hover">
      <button
        onClick={() => onSelect(node.id)}
        onDoubleClick={() => hasChildren && onToggle(node.id)}
        className={cn(
          'w-[360px] flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 border-r border-border text-mini text-left hover:bg-accent/40 font-normal truncate min-w-0 transition-colors',
          selected && 'bg-primary/10 hover:bg-primary/15',
        )}
        style={{ paddingLeft: 12 + level * 14 }}
      >
        {hasChildren ? (
          <span
            onClick={(e) => {
              e.stopPropagation()
              onToggle(node.id)
            }}
            className="w-3.5 h-3.5 flex items-center justify-center text-muted-foreground hover:text-foreground mr-0.5"
          >
            {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </span>
        ) : (
          <span className="w-3.5 h-3.5 flex items-center justify-center mr-0.5">
            <span className={cn('w-1 h-1 rounded-full', node.isCritical ? 'bg-danger' : 'bg-muted-foreground/50')} />
          </span>
        )}
        <span className={cn(
          'flex-shrink-0 mr-0.5',
          node.type === 'phase' && 'text-warning',
          node.type === 'item' && 'text-info',
          node.type === 'task' && 'text-muted-foreground',
        )}>
          {node.type === 'phase' ? '◆' : node.type === 'item' ? '▪' : '·'}
        </span>
        <span className="flex-1 text-left truncate mr-1.5">{node.name}</span>
      </button>
      <div className="flex-1 relative h-7 min-w-0">
        {/* grid */}
        <div className="absolute inset-0 grid grid-cols-22 pointer-events-none">
          {Array.from({ length: 22 }).map((_, i) => (
            <div key={i} className="border-r border-border/20 last:border-r-0" />
          ))}
        </div>
        {/* bar */}
        <button
          onClick={() => onSelect(node.id)}
          className={cn(
            'absolute top-1 bottom-1 rounded-sm border transition-all hover:brightness-110',
            isCritical ? 'border-danger/50 critical-glow' : 'border-transparent',
            selected && 'ring-2 ring-primary/40',
          )}
          style={{ left: `${left}%`, width: `${width}%`, backgroundColor: isCritical ? 'rgb(239 68 68 / 0.15)' : 'rgb(20 184 166 / 0.15)' }}
          title={`${node.name} — ${node.progress}% · ${fmtDate(node.startDate)} → ${fmtDate(node.endDate)}`}
        >
          <div className={cn('absolute inset-y-0 left-0 rounded-sm', barColor)} style={{ width: `${node.progress}%` }} />
          <div className={cn('absolute inset-0 flex items-center px-1.5 overflow-hidden')}>
            <span className="text-[10px] text-white font-medium truncate drop-shadow">
              {node.progress}%
            </span>
          </div>
        </button>

        {/* Avatars */}
        {displaySettings.showAvatars && nodeUsers.length > 0 && (
          <div
            className="absolute top-1 bottom-1 flex items-center gap-1 z-20"
            style={{ left: `calc(${left}% + ${width}% + 12px)` }}
          >
            <div className="flex items-center -space-x-1">
              {nodeUsers.slice(0, 3).map((u) => (
                <Avatar
                  key={u.id}
                  initials={u.initials}
                  color={u.color}
                  size={18}
                  ring
                  title={u.name}
                />
              ))}
              {nodeUsers.length > 3 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onShowParticipants(node.name, nodeUsers)
                  }}
                  className="w-[18px] h-[18px] rounded-full bg-muted border border-border text-muted-foreground flex items-center justify-center font-bold text-[9px] ring-1 ring-background hover:bg-accent hover:text-foreground transition-colors ml-0.5"
                  title="Xem tất cả người tham gia"
                >
                  ...
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// WBS DETAIL PANEL
// ============================================================================

function WBSDetailPanel({ wbsId, onClose }: { wbsId: string; onClose: () => void }) {
  const node = useMemo(() => findWbsNode(WBS_P1, wbsId), [wbsId])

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
