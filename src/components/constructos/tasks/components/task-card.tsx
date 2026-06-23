import { useDraggable } from '@dnd-kit/core'
import { cn } from '@/lib/utils'
import { Calendar, Paperclip, MessageSquare, User } from 'lucide-react'
import { userById, fmtDate, daysUntil, type Task } from '../../data'
import { AvatarGroup, PriorityPill } from '../../ui-bits'

export function TaskCard({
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

      {/* Project + Kind badge */}
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-2">
        <span className="truncate">{task.projectName}</span>
        {task.kind === 'personal' && (
          <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-violet-500/10 text-violet-500 whitespace-nowrap flex-shrink-0">
            <User className="w-2.5 h-2.5" />
            Cá nhân
          </span>
        )}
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

      {/* Progress Bar */}
      {task.progress !== undefined && task.progress > 0 && (
        <div className="mb-2 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>Tiến độ</span>
            <span className="font-semibold text-primary">{task.progress}%</span>
          </div>
          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${task.progress}%` }}
            />
          </div>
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
