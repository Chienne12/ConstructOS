'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { ChevronDown, Plus, Settings, MapPin, User, Calendar, Layers } from 'lucide-react'
import {
  PROJECTS,
  WBS_P1,
  fmtDate,
  USERS,
  ROLE_LABELS,
  type WBNode,
  type Project,
  type User as DataUser,
} from '../data'
import { ProjectStatusBadge } from '../ui-bits'
import { Button } from '@/components/ui/button'

// Sub-components
import { ProjectMeta } from './components/project-meta'
import { GanttHeader } from './components/gantt-header'
import { GanttBody } from './components/gantt-body'
import { WBSDetailPanel } from './components/wbs-detail-panel'
import { CreateProjectModal } from './components/create-project-modal'
import { AddWbsModal } from './components/add-wbs-modal'
import { ActiveUsersModal } from './components/active-users-modal'
import { ProjectMembersModal } from './components/project-members-modal'

export function ProjectsView() {
  const [projects, setProjects] = useState<Project[]>(PROJECTS)
  const [selectedProject, setSelectedProject] = useState(PROJECTS[0].id)
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['w1', 'w2', 'w3', 'w_p2_1', 'w_p2_2']))
  const [selectedWbs, setSelectedWbs] = useState<string | null>('w3.4')
  const [activeUsersPopup, setActiveUsersPopup] = useState<{ nodeName: string; users: DataUser[] } | null>(null)
  const [showProjectMembers, setShowProjectMembers] = useState(false)
  const [memberSearchQuery, setMemberSearchQuery] = useState('')
  const [showSettingsPopup, setShowSettingsPopup] = useState(false)
  const [showProjectDropdown, setShowProjectDropdown] = useState(false)
  const [displaySettings, setDisplaySettings] = useState({
    showAvatars: true,
    showCriticalPath: true,
    showTodayLine: true,
  })

  // Dynamic WBS data state map
  const [wbsMap, setWbsMap] = useState<Record<string, WBNode[]>>({
    p1: WBS_P1,
    p2: [
      {
        id: 'w_p2_1',
        name: 'Giai đoạn 1 — Thiết kế kỹ thuật',
        type: 'phase',
        progress: 80,
        startDate: '2025-03-15',
        endDate: '2025-06-30',
        children: [
          {
            id: 'w_p2_1.1',
            name: 'Thiết kế cơ sở TTM',
            type: 'item',
            progress: 100,
            startDate: '2025-03-15',
            endDate: '2025-05-15',
            assigneeId: 'u4',
          },
          {
            id: 'w_p2_1.2',
            name: 'Phê duyệt PCCC & Môi trường',
            type: 'item',
            progress: 60,
            startDate: '2025-05-01',
            endDate: '2025-06-30',
            assigneeId: 'u8',
          }
        ]
      },
      {
        id: 'w_p2_2',
        name: 'Giai đoạn 2 — Thi công móng hầm',
        type: 'phase',
        progress: 50,
        startDate: '2025-07-01',
        endDate: '2026-02-28',
        children: [
          {
            id: 'w_p2_2.1',
            name: 'Khoan cọc nhồi',
            type: 'item',
            progress: 100,
            startDate: '2025-07-01',
            endDate: '2025-10-31',
            assigneeId: 'u3',
          },
          {
            id: 'w_p2_2.2',
            name: 'Thi công vách hầm B1, B2',
            type: 'item',
            progress: 0,
            startDate: '2025-11-01',
            endDate: '2026-02-28',
            assigneeId: 'u3',
          }
        ]
      }
    ],
    p3: [
      {
        id: 'w_p3_1',
        name: 'Giai đoạn 1 — Chuẩn bị mặt bằng & Cọc',
        type: 'phase',
        progress: 100,
        startDate: '2024-11-01',
        endDate: '2025-02-28',
      }
    ],
    p4: [
      {
        id: 'w_p4_1',
        name: 'Giai đoạn 1 — Thiết kế kiến trúc',
        type: 'phase',
        progress: 40,
        startDate: '2026-01-10',
        endDate: '2026-04-30',
      }
    ]
  })

  // Modals visibility states
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false)
  const [showAddWbsModal, setShowAddWbsModal] = useState(false)
  const [parentWbsNode, setParentWbsNode] = useState<WBNode | null>(null)

  // New Project Form State
  const [newProject, setNewProject] = useState({
    name: '',
    location: '',
    description: '',
    startDate: '2026-06-22',
    endDate: '2027-06-22',
    contractValue: '10000000000',
    pm: 'Trần Thị Bình',
    avatarColor: '#0d9488',
  })

  // New WBS Form State
  const [newWbs, setNewWbs] = useState({
    name: '',
    type: 'phase' as 'phase' | 'item' | 'task',
    progress: '0',
    startDate: '2026-06-22',
    endDate: '2026-07-22',
    assigneeId: '',
    isCritical: false,
  })

  const project = projects.find((p) => p.id === selectedProject) || projects[0]
  const currentWbs = wbsMap[project.id] || []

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
    currentWbs.forEach(collect)

    return Array.from(ids)
      .map((id) => USERS.find((u) => u.id === id))
      .filter(Boolean) as DataUser[]
  }, [project, currentWbs])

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

  function handleCreateProject(e: React.FormEvent) {
    e.preventDefault()
    if (!newProject.name.trim()) return

    const newId = 'p_' + Date.now()
    const projectObj: Project = {
      id: newId,
      name: newProject.name,
      location: newProject.location || 'Chưa xác định',
      description: newProject.description,
      startDate: newProject.startDate,
      endDate: newProject.endDate,
      progress: 0,
      status: 'on_track',
      contractValue: Number(newProject.contractValue) || 0,
      owner: 'Diamond Holding House (DHH)',
      pm: newProject.pm,
      avatarColor: newProject.avatarColor,
    }

    setProjects((prev) => [...prev, projectObj])
    setWbsMap((prev) => ({
      ...prev,
      [newId]: [
        {
          id: 'w_' + newId + '_1',
          name: 'Giai đoạn 1 — Khởi tạo dự án',
          type: 'phase',
          progress: 0,
          startDate: newProject.startDate,
          endDate: newProject.endDate,
        }
      ]
    }))
    setSelectedProject(newId)
    setSelectedWbs('w_' + newId + '_1')
    setShowCreateProjectModal(false)
    setNewProject({
      name: '',
      location: '',
      description: '',
      startDate: '2026-06-22',
      endDate: '2027-06-22',
      contractValue: '10000000000',
      pm: 'Trần Thị Bình',
      avatarColor: '#0d9488',
    })
  }

  function handleCreateWbs(e: React.FormEvent) {
    e.preventDefault()
    if (!newWbs.name.trim()) return

    const newId = 'w_' + Date.now()
    const nodeObj: WBNode = {
      id: newId,
      name: newWbs.name,
      type: newWbs.type,
      progress: Number(newWbs.progress) || 0,
      startDate: newWbs.startDate,
      endDate: newWbs.endDate,
      isCritical: newWbs.isCritical,
    }
    if (newWbs.assigneeId) {
      nodeObj.assigneeId = newWbs.assigneeId
      nodeObj.assigneeIds = [newWbs.assigneeId]
    }

    if (parentWbsNode) {
      setWbsMap((prev) => ({
        ...prev,
        [project.id]: addChildToTree(prev[project.id] || [], parentWbsNode.id, nodeObj)
      }))
      setExpanded((prev) => {
        const next = new Set(prev)
        next.add(parentWbsNode.id)
        return next
      })
    } else {
      setWbsMap((prev) => ({
        ...prev,
        [project.id]: [...(prev[project.id] || []), nodeObj]
      }))
    }

    setSelectedWbs(newId)
    setShowAddWbsModal(false)
    setNewWbs({
      name: '',
      type: 'phase',
      progress: '0',
      startDate: '2026-06-22',
      endDate: '2026-07-22',
      assigneeId: '',
      isCritical: false,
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
              <div className="fixed inset-0 z-30" onClick={() => setShowProjectDropdown(false)} />
              <div className="absolute left-0 mt-2 w-[340px] rounded-xl border border-border/80 bg-popover/95 backdrop-blur-md text-popover-foreground shadow-xl p-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="text-[10px] font-semibold text-muted-foreground/80 px-2.5 py-1.5 mb-1 uppercase tracking-wider">
                  Chọn dự án
                </div>
                <div className="space-y-1">
                  {projects.map((p) => {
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
          <Button size="sm" className="btn-compact" onClick={() => setShowCreateProjectModal(true)}>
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
                <div className="fixed inset-0 z-30" onClick={() => setShowSettingsPopup(false)} />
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
          <GanttHeader
            currentWbs={currentWbs}
            onAddRoot={() => {
              setParentWbsNode(null)
              setNewWbs((prev) => ({
                ...prev,
                type: 'phase',
                startDate: project.startDate,
                endDate: project.endDate,
              }))
              setShowAddWbsModal(true)
            }}
          />
          <div className="flex-1 overflow-auto">
            <GanttBody
              nodes={currentWbs}
              expanded={expanded}
              onToggle={toggle}
              selected={selectedWbs}
              onSelect={setSelectedWbs}
              onShowParticipants={(name, users) => setActiveUsersPopup({ nodeName: name, users })}
              displaySettings={displaySettings}
              onAddChild={(node) => {
                setParentWbsNode(node)
                setNewWbs((prev) => ({
                  ...prev,
                  type: node.type === 'phase' ? 'item' : 'task',
                  startDate: node.startDate,
                  endDate: node.endDate,
                }))
                setShowAddWbsModal(true)
              }}
            />
          </div>
        </div>

        {/* Detail panel */}
        {selectedWbs && (
          <WBSDetailPanel
            wbsId={selectedWbs}
            currentWbs={currentWbs}
            onClose={() => setSelectedWbs(null)}
            onAddChild={(node) => {
              setParentWbsNode(node)
              setNewWbs((prev) => ({
                ...prev,
                type: node.type === 'phase' ? 'item' : 'task',
                startDate: node.startDate,
                endDate: node.endDate,
              }))
              setShowAddWbsModal(true)
            }}
          />
        )}
      </div>

      {activeUsersPopup && (
        <ActiveUsersModal
          nodeName={activeUsersPopup.nodeName}
          users={activeUsersPopup.users}
          onClose={() => setActiveUsersPopup(null)}
        />
      )}

      {showProjectMembers && (
        <ProjectMembersModal
          projectName={project.name}
          projectMembersCount={projectMembers.length}
          filteredMembers={filteredMembers}
          memberSearchQuery={memberSearchQuery}
          setMemberSearchQuery={setMemberSearchQuery}
          onClose={() => {
            setShowProjectMembers(false)
            setMemberSearchQuery('')
          }}
        />
      )}

      {showCreateProjectModal && (
        <CreateProjectModal
          newProject={newProject}
          setNewProject={setNewProject}
          onClose={() => setShowCreateProjectModal(false)}
          onSubmit={handleCreateProject}
        />
      )}

      {showAddWbsModal && (
        <AddWbsModal
          newWbs={newWbs}
          setNewWbs={setNewWbs}
          parentWbsNode={parentWbsNode}
          onClose={() => setShowAddWbsModal(false)}
          onSubmit={handleCreateWbs}
        />
      )}
    </div>
  )
}

function addChildToTree(nodes: WBNode[], parentId: string, child: WBNode): WBNode[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return {
        ...node,
        children: [...(node.children || []), child],
      }
    }
    if (node.children) {
      return {
        ...node,
        children: addChildToTree(node.children, parentId, child),
      }
    }
    return node
  })
}
