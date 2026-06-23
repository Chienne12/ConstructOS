'use client'

import { useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { cn } from '@/lib/utils'
import { Plus, Filter, Clock, X, Flag, Users, User, LayoutList, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'

import {
  TASKS,
  PROJECTS,
  USERS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  daysUntil,
  type Task,
  type TaskStatus,
  type TaskKind,
  type Priority,
  type User as AppUser,
} from '../data'

import { FilterDropdown } from './components/filter-dropdown'
import { KanbanColumn } from './components/kanban-column'
import { TaskCard } from './components/task-card'
import { TaskDetailPanel } from './components/task-detail-panel'
import { CreateTaskModal } from './components/create-task-modal'

const COLUMNS: { key: TaskStatus; label: string; accent: string }[] = [
  { key: 'todo', label: 'To-do', accent: 'border-t-border' },
  { key: 'in_progress', label: 'Đang làm', accent: 'border-t-info' },
  { key: 'review', label: 'Đang duyệt', accent: 'border-t-warning' },
  { key: 'done', label: 'Hoàn thành', accent: 'border-t-success' },
]

const FILTER_PRIORITIES: (Priority | 'all')[] = ['all', 'critical', 'high', 'normal', 'low']

const KIND_TABS: { key: TaskKind | 'all'; label: string; icon: React.ReactNode }[] = [
  { key: 'all', label: 'Tất cả', icon: <LayoutList className="w-3.5 h-3.5" /> },
  { key: 'assigned', label: 'Được giao', icon: <Users className="w-3.5 h-3.5" /> },
  { key: 'personal', label: 'Cá nhân', icon: <User className="w-3.5 h-3.5" /> },
]

export function TasksView({ currentUser }: { currentUser: AppUser }) {
  const [tasks, setTasks] = useState<Task[]>(TASKS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selected, setSelected] = useState<Task | null>(null)
  const [filterProject, setFilterProject] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [filterKind, setFilterKind] = useState<TaskKind | 'all'>('all')
  const [filterDueDate, setFilterDueDate] = useState<'all' | 'today' | '3_days' | 'overdue'>('all')
  const [filterCreatedBy, setFilterCreatedBy] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')
  const [createTaskStatus, setCreateTaskStatus] = useState<TaskStatus | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  )

  // Filter tasks: related to currentUser + matches active filters
  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      // 1. Chỉ hiển thị công việc liên quan đến người dùng hiện tại
      const isRelated =
        t.assigneeIds.includes(currentUser.id) ||
        t.watcherIds.includes(currentUser.id) ||
        t.createdBy === currentUser.id
      if (!isRelated) return false

      // 2. Dự án
      if (filterProject !== 'all' && t.projectId !== filterProject) return false

      // 3. Ưu tiên
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false

      // 4. Loại công việc
      if (filterKind !== 'all' && t.kind !== filterKind) return false

      // 5. Hạn chót
      if (filterDueDate !== 'all') {
        const diff = daysUntil(t.dueDate)
        if (filterDueDate === 'today' && diff !== 0) return false
        if (filterDueDate === 'overdue' && !(t.status !== 'done' && diff < 0)) return false
        if (filterDueDate === '3_days' && !(diff >= 0 && diff <= 3)) return false
      }

      // 6. Người giao việc
      if (filterCreatedBy !== 'all' && t.createdBy !== filterCreatedBy) return false

      // 7. Trạng thái
      if (filterStatus !== 'all' && t.status !== filterStatus) return false

      return true
    })
  }, [tasks, currentUser.id, filterProject, filterPriority, filterKind, filterDueDate, filterCreatedBy, filterStatus])

  const grouped = useMemo(() => {
    const g: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], review: [], done: [] }
    filtered.forEach((t) => g[t.status].push(t))
    return g
  }, [filtered])

  // Count per kind for tab badges — only for tasks related to currentUser
  const kindCounts = useMemo(() => {
    const counts = { all: 0, assigned: 0, personal: 0 }
    tasks.forEach((t) => {
      const isRelated =
        t.assigneeIds.includes(currentUser.id) ||
        t.watcherIds.includes(currentUser.id) ||
        t.createdBy === currentUser.id
      if (isRelated) {
        counts.all++
        counts[t.kind]++
      }
    })
    return counts
  }, [tasks, currentUser.id])

  function handleDragStart(e: DragStartEvent) {
    setActiveId(e.active.id as string)
  }

  function handleDragEnd(e: DragEndEvent) {
    const id = e.active.id as string
    const dest = e.over?.id as TaskStatus | undefined
    setActiveId(null)
    if (!dest) return

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const oldStatusLabel = STATUS_LABELS[t.status]
          const newStatusLabel = STATUS_LABELS[dest]
          const newActivity = {
            id: 'act_' + Date.now(),
            action: `Chuyển trạng thái từ "${oldStatusLabel}" sang "${newStatusLabel}"`,
            actorName: currentUser.name,
            at: new Date().toISOString(),
          }
          return {
            ...t,
            status: dest,
            activities: [newActivity, ...(t.activities || [])],
          }
        }
        return t
      }),
    )
  }

  function handleCreateTask(taskObj: Task) {
    setTasks((prev) => [...prev, taskObj])
  }

  function handleAddComment(taskId: string, commentBody: string) {
    if (!commentBody.trim()) return
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const newComment = {
            id: 'cmt_' + Date.now(),
            body: commentBody,
            actorName: currentUser.name,
            actorInitials: currentUser.initials,
            actorColor: currentUser.color,
            at: new Date().toISOString(),
          }
          return {
            ...t,
            comments: t.comments + 1,
            commentsList: [...(t.commentsList || []), newComment],
          }
        }
        return t
      }),
    )
  }

  function handleUpdateTask(updatedTask: Task) {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)))
  }

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null
  const hasFilters =
    filterProject !== 'all' ||
    filterPriority !== 'all' ||
    filterDueDate !== 'all' ||
    filterCreatedBy !== 'all' ||
    filterStatus !== 'all'

  const currentSelectedTask = selected ? tasks.find((t) => t.id === selected.id) || selected : null

  return (
    <div className="h-full flex">
      {/* Board */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar — Linear-style compact */}
        <div className="border-b border-border px-4 py-2.5 flex flex-col gap-2">
          {/* Row 1: Title + Kind tabs */}
          <div className="flex items-center gap-3">
            <h1 className="text-base font-semibold mr-1">Bảng Kanban</h1>

            {/* Kind tabs — pill style */}
            <div className="flex items-center bg-muted/50 rounded-lg p-0.5 gap-0.5">
              {KIND_TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilterKind(tab.key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-mini font-medium transition-all',
                    filterKind === tab.key
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.icon}
                  {tab.label}
                  <span className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded-full font-semibold tabular-nums',
                    filterKind === tab.key
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground',
                  )}>
                    {kindCounts[tab.key]}
                  </span>
                </button>
              ))}
            </div>

            <span className="text-mini text-muted-foreground ml-auto">
              {filtered.length} công việc hiển thị
            </span>
          </div>

          {/* Row 2: Filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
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
            <FilterDropdown
              icon={<Clock className="w-3 h-3" />}
              label="Hạn chót"
              value={
                filterDueDate === 'all' ? 'Tất cả' :
                filterDueDate === 'today' ? 'Đến hạn hôm nay' :
                filterDueDate === 'overdue' ? 'Đã quá hạn' :
                'Sắp đến hạn (3 ngày)'
              }
              options={[
                { v: 'all', l: 'Tất cả thời hạn' },
                { v: 'today', l: 'Đến hạn hôm nay' },
                { v: 'overdue', l: 'Đã quá hạn' },
                { v: '3_days', l: 'Sắp đến hạn (3 ngày)' },
              ]}
              onSelect={(v) => setFilterDueDate(v as any)}
            />
            <FilterDropdown
              icon={<Users className="w-3 h-3" />}
              label="Người giao"
              value={filterCreatedBy === 'all' ? 'Tất cả' : USERS.find((u) => u.id === filterCreatedBy)?.name || ''}
              options={[
                { v: 'all', l: 'Tất cả người giao' },
                ...USERS.map((u) => ({ v: u.id, l: u.name })),
              ]}
              onSelect={(v) => setFilterCreatedBy(v)}
            />
            <FilterDropdown
              icon={<Calendar className="w-3 h-3" />}
              label="Trạng thái"
              value={filterStatus === 'all' ? 'Tất cả' : STATUS_LABELS[filterStatus]}
              options={[
                { v: 'all', l: 'Tất cả trạng thái' },
                { v: 'todo', l: 'To-do' },
                { v: 'in_progress', l: 'Đang làm' },
                { v: 'review', l: 'Đang duyệt' },
                { v: 'done', l: 'Hoàn thành' },
              ]}
              onSelect={(v) => setFilterStatus(v as any)}
            />
            {hasFilters && (
              <button
                onClick={() => {
                  setFilterProject('all')
                  setFilterPriority('all')
                  setFilterDueDate('all')
                  setFilterCreatedBy('all')
                  setFilterStatus('all')
                }}
                className="btn-compact inline-flex items-center gap-1 px-2 rounded border border-dashed border-border text-mini text-muted-foreground hover:text-foreground hover:bg-accent"
              >
                <X className="w-3 h-3" />
                Xóa lọc
              </button>
            )}
            <div className="ml-auto">
              <Button size="sm" className="btn-compact" onClick={() => setCreateTaskStatus('todo')}>
                <Plus className="w-3.5 h-3.5" />
                Tạo công việc
              </Button>
            </div>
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
                  onAddTask={() => setCreateTaskStatus(col.key)}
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
      {currentSelectedTask && (
        <TaskDetailPanel
          task={currentSelectedTask}
          currentUser={currentUser}
          onClose={() => setSelected(null)}
          onAddComment={(commentBody) => handleAddComment(currentSelectedTask.id, commentBody)}
          onUpdateTask={handleUpdateTask}
        />
      )}

      {/* MODAL: TẠO CÔNG VIỆC MỚI KANBAN */}
      {createTaskStatus !== null && (
        <CreateTaskModal
          defaultStatus={createTaskStatus}
          defaultKind={filterKind !== 'all' ? filterKind : 'assigned'}
          currentUser={currentUser}
          onClose={() => setCreateTaskStatus(null)}
          onSubmit={handleCreateTask}
        />
      )}
    </div>
  )
}
