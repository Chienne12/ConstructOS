'use client'

import { useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { cn } from '@/lib/utils'
import {
  Plus,
  Paperclip,
  MessageSquare,
  Clock,
  Calendar,
  Filter,
  X,
  Tag as TagIcon,
  Flag,
  ChevronDown,
} from 'lucide-react'
import {
  TASKS,
  USERS,
  PROJECTS,
  userById,
  vnd,
  fmtDate,
  fmtDateTime,
  daysUntil,
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Task,
  type TaskStatus,
  type Priority,
} from './data'
import { Avatar, AvatarGroup, PriorityPill, TaskStatusBadge } from './ui-bits'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

const COLUMNS: { key: TaskStatus; label: string; accent: string }[] = [
  { key: 'todo', label: 'To-do', accent: 'border-t-border' },
  { key: 'in_progress', label: 'Đang làm', accent: 'border-t-info' },
  { key: 'review', label: 'Đang duyệt', accent: 'border-t-warning' },
  { key: 'done', label: 'Hoàn thành', accent: 'border-t-success' },
]

const FILTER_PROJECTS = ['all', ...PROJECTS.map((p) => p.id)]
const FILTER_PRIORITIES: (Priority | 'all')[] = ['all', 'critical', 'high', 'normal', 'low']

export function TasksView() {
  const [tasks, setTasks] = useState<Task[]>(TASKS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selected, setSelected] = useState<Task | null>(null)
  const [filterProject, setFilterProject] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [showOverdueOnly, setShowOverdueOnly] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  )

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (filterProject !== 'all' && t.projectId !== filterProject) return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (showOverdueOnly && !(t.status !== 'done' && daysUntil(t.dueDate) < 0)) return false
      return true
    })
  }, [tasks, filterProject, filterPriority, showOverdueOnly])

  const grouped = useMemo(() => {
    const g: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], review: [], done: [] }
    filtered.forEach((t) => g[t.status].push(t))
    return g
  }, [filtered])

  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string)
  }
  function handleDragEnd(e: DragEndEvent) {
    const id = e.active.id as string
    const dest = e.over?.id as TaskStatus | undefined
    setActiveId(null)
    if (!dest) return
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: dest } : t)),
    )
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null

  return (
    <div className="h-full flex">
      {/* Board */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar — Linear-style compact */}
        <div className="border-b border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
          <h1 className="text-base font-semibold mr-2">Bảng Kanban cá nhân</h1>
          <span className="text-mini text-muted-foreground">·</span>
          <span className="text-mini text-muted-foreground">{filtered.length} công việc</span>

          <div className="ml-auto flex items-center gap-1.5 flex-wrap">
            <FilterDropdown
              icon={<Filter className="w-3 h-3" />}
              label="Dự án"
              value={filterProject === 'all' ? 'Tất cả' : PROJECTS.find((p) => p.id === filterProject)?.name?.slice(0, 20) || ''}
              options={[{ v: 'all', l: 'Tất cả dự án' }, ...PROJECTS.map((p) => ({ v: p.id, l: p.name }))]}
              onSelect={(v) => setFilterProject(v)}
            />
            <FilterDropdown
              icon={<Flag className="w-3 h-3" />}
              label="Ưu tiên"
              value={filterPriority === 'all' ? 'Tất cả' : PRIORITY_LABELS[filterPriority]}
              options={[{ v: 'all', l: 'Tất cả ưu tiên' }, ...FILTER_PRIORITIES.filter((p) => p !== 'all').map((p) => ({ v: p, l: PRIORITY_LABELS[p] }))]}
              onSelect={(v) => setFilterPriority(v as Priority | 'all')}
            />
            <button
              onClick={() => setShowOverdueOnly((s) => !s)}
              className={cn(
                'btn-compact inline-flex items-center gap-1.5 px-2 rounded border text-mini',
                showOverdueOnly
                  ? 'bg-danger/10 text-danger border-danger/30'
                  : 'bg-background text-muted-foreground border-border hover:bg-accent',
              )}
            >
              <Clock className="w-3 h-3" />
              Quá hạn
            </button>
            {(filterProject !== 'all' || filterPriority !== 'all' || showOverdueOnly) && (
              <button
                onClick={() => { setFilterProject('all'); setFilterPriority('all'); setShowOverdueOnly(false) }}
                className="btn-compact inline-flex items-center gap-1 px-2 rounded text-mini text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                <X className="w-3 h-3" />
                Xóa lọc
              </button>
            )}
            <Button size="sm" className="btn-compact">
              <Plus className="w-3.5 h-3.5" />
              Tạo công việc
            </Button>
          </div>
        </div>

        {/* Board */}
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex-1 overflow-x-auto overflow-y-hidden">
            <div className="flex gap-3 p-4 h-full min-w-max">
              {COLUMNS.map((col) => (
                <KanbanColumn
                  key={col.key}
                  status={col.key}
                  label={col.label}
                  accent={col.accent}
                  tasks={grouped[col.key]}
                  onSelect={setSelected}
                  selectedId={selected?.id}
                />
              ))}
            </div>
          </div>
          <DragOverlay>
            {activeTask ? <TaskCard task={activeTask} dragging /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Right detail panel — Notion-style collapsible */}
      {selected && (
        <TaskDetailPanel task={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}

// ============================================================================
// KANBAN COLUMN
// ============================================================================

function KanbanColumn({
  status,
  label,
  accent,
  tasks,
  onSelect,
  selectedId,
}: {
  status: TaskStatus
  label: string
  accent: string
  tasks: Task[]
  onSelect: (t: Task) => void
  selectedId?: string
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'w-[290px] flex-shrink-0 flex flex-col rounded-md border-t-2 bg-muted/30',
        accent,
        isOver && 'bg-accent/60 ring-2 ring-primary/20',
      )}
    >
      <div className="px-3 py-2 flex items-center gap-2 border-b border-border/60">
        <span className="text-mini font-semibold">{label}</span>
        <span className="text-[11px] text-muted-foreground text-mono-num tabular-nums bg-background px-1.5 rounded">
          {tasks.length}
        </span>
        <button className="ml-auto w-5 h-5 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <Plus className="w-3 h-3" />
        </button>
      </div>
      <ScrollArea className="flex-1 p-2">
        <div className="space-y-2">
          {tasks.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              onClick={() => onSelect(t)}
              selected={selectedId === t.id}
            />
          ))}
          {tasks.length === 0 && (
            <div className="text-center text-[11px] text-muted-foreground py-8 border border-dashed border-border/60 rounded-md">
              Kéo thả công việc vào đây
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

// ============================================================================
// TASK CARD — draggable
// ============================================================================

function TaskCard({
  task,
  onClick,
  selected,
  dragging,
}: {
  task: Task
  onClick?: () => void
  selected?: boolean
  dragging?: boolean
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: task.id })
  const assignees = task.assigneeIds.map((id) => userById(id)!).filter(Boolean)
  const d = daysUntil(task.dueDate)
  const isOverdue = task.status !== 'done' && d < 0
  const isDueToday = task.status !== 'done' && d === 0

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={cn(
        'group bg-card rounded-md border p-2.5 cursor-grab active:cursor-grabbing transition-shadow',
        'hover:shadow-sm hover:border-primary/30',
        selected && 'ring-2 ring-primary/40 border-primary/40',
        isDragging && 'opacity-40',
        dragging && 'shadow-lg rotate-2',
        isOverdue && 'border-l-2 border-l-danger',
      )}
    >
      {/* Title + priority */}
      <div className="flex items-start gap-1.5 mb-1.5">
        <div className="flex-1 text-mini font-medium leading-snug">{task.title}</div>
        <PriorityPill priority={task.priority} className="flex-shrink-0" />
      </div>

      {/* Project + WBS */}
      <div className="text-[11px] text-muted-foreground mb-2 truncate">
        {task.projectName}
      </div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex items-center gap-1 mb-2 flex-wrap">
          {task.tags.map((tag) => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-border/60">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className={cn(
            'inline-flex items-center gap-0.5 tabular-nums',
            isOverdue ? 'text-danger font-medium' : isDueToday ? 'text-warning font-medium' : '',
          )}>
            <Calendar className="w-3 h-3" />
            <span className="text-mono-num">{fmtDate(task.dueDate)}</span>
          </span>
          {task.attachments > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <Paperclip className="w-3 h-3" />
              {task.attachments}
            </span>
          )}
          {task.comments > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <MessageSquare className="w-3 h-3" />
              {task.comments}
            </span>
          )}
        </div>
        <AvatarGroup users={assignees} max={3} size={18} />
      </div>
    </div>
  )
}

// ============================================================================
// TASK DETAIL PANEL
// ============================================================================

function TaskDetailPanel({ task, onClose }: { task: Task; onClose: () => void }) {
  const assignees = task.assigneeIds.map((id) => userById(id)!).filter(Boolean)
  const watchers = task.watcherIds.map((id) => userById(id)!).filter(Boolean)
  const creator = userById(task.createdBy)
  const d = daysUntil(task.dueDate)
  const isOverdue = task.status !== 'done' && d < 0

  return (
    <aside className="w-[360px] flex-shrink-0 border-l border-border bg-background flex flex-col">
      <div className="px-4 py-2.5 border-b border-border flex items-center gap-2">
        <span className="text-mini font-medium text-muted-foreground">{task.id.toUpperCase()}</span>
        <TaskStatusBadge status={task.status} />
        <button onClick={onClose} className="ml-auto w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <h2 className="text-smol font-semibold leading-tight">{task.title}</h2>
          <p className="text-mini text-muted-foreground leading-relaxed">{task.description}</p>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-mini">
            <Meta label="Người thực hiện">
              <AvatarGroup users={assignees} max={3} size={20} />
            </Meta>
            <Meta label="Người theo dõi">
              <AvatarGroup users={watchers} max={3} size={20} />
            </Meta>
            <Meta label="Ưu tiên">
              <PriorityPill priority={task.priority} />
            </Meta>
            <Meta label="Trạng thái">
              <TaskStatusBadge status={task.status} />
            </Meta>
            <Meta label="Ngày bắt đầu">
              <span className="text-mono-num">{fmtDate(task.startDate)}</span>
            </Meta>
            <Meta label="Hạn chót">
              <span className={cn('text-mono-num', isOverdue && 'text-danger font-medium')}>
                {fmtDate(task.dueDate)} {d < 0 ? `(quá hạn ${Math.abs(d)} ngày)` : d === 0 ? '(hôm nay)' : `(còn ${d} ngày)`}
              </span>
            </Meta>
            <Meta label="Dự án">
              <span className="truncate">{task.projectName}</span>
            </Meta>
            <Meta label="Hạng mục WBS">
              <span className="text-mono-num">{task.wbsId || '—'}</span>
            </Meta>
            <Meta label="Người tạo">
              <span>{creator?.name}</span>
            </Meta>
          </div>

          {/* Tags */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Thẻ</div>
            <div className="flex items-center gap-1 flex-wrap">
              {task.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[11px]">
                  <TagIcon className="w-2.5 h-2.5 mr-0.5" />
                  {tag}
                </Badge>
              ))}
              <button className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5">
                <Plus className="w-2.5 h-2.5" /> Thêm thẻ
              </button>
            </div>
          </div>

          {/* Sub-task / Attachments / Comments */}
          <div className="space-y-1.5">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Bình luận · {task.comments}</div>
            <div className="rounded-md border border-border p-2.5 bg-muted/30">
              <div className="flex items-start gap-2">
                <Avatar initials="BT" color="#0d9488" size={22} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-mini font-medium">Trần Thị Bình</span>
                    <span className="text-[11px] text-muted-foreground text-mono-num">21/06/2026 09:15</span>
                  </div>
                  <p className="text-mini mt-1">Cường, nhớ đối chiếu bản vẽ KT và MEP trước khi đổ bê tông sàn T14 nhé.</p>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2 pt-1">
              <Avatar initials="LC" color="#c2410c" size={22} />
              <input
                placeholder="Thêm bình luận…"
                className="flex-1 h-7 px-2 text-mini rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Activity log */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Nhật ký hoạt động</div>
            <div className="space-y-1.5">
              {[
                { a: 'Trần Thị Bình chuyển trạng thái sang "Đang làm"', at: '2026-06-21T09:30:00' },
                { a: 'Trần Thị Bình gán cho Lê Hoàng Cường', at: '2026-06-21T09:25:00' },
                { a: 'Trần Thị Bình tạo công việc', at: '2026-06-21T09:15:00' },
              ].map((log, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] text-muted-foreground">
                  <span className="w-1 h-1 rounded-full bg-muted-foreground/50 mt-1.5" />
                  <div className="flex-1">
                    <div>{log.a}</div>
                    <div className="text-mono-num text-[10px] text-muted-foreground/70">{fmtDateTime(log.at)}</div>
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

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground mb-0.5">{label}</div>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  )
}

// ============================================================================
// FILTER DROPDOWN
// ============================================================================

function FilterDropdown({
  icon,
  label,
  value,
  options,
  onSelect,
}: {
  icon: React.ReactNode
  label: string
  value: string
  options: { v: string; l: string }[]
  onSelect: (v: string) => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn-compact inline-flex items-center gap-1.5 px-2 rounded border border-border bg-background text-mini text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        {icon}
        <span className="text-[10px] uppercase tracking-wide">{label}:</span>
        <span className="text-foreground truncate max-w-[120px]">{value}</span>
        <ChevronDown className="w-3 h-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 mt-1 min-w-[200px] max-w-[280px] rounded-md border border-border bg-popover shadow-md py-1 max-h-[300px] overflow-y-auto">
            {options.map((o) => (
              <button
                key={o.v}
                onClick={() => { onSelect(o.v); setOpen(false) }}
                className="w-full text-left px-3 py-1.5 text-mini hover:bg-accent truncate"
              >
                {o.l}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
