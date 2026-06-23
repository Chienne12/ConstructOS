import { useDroppable } from '@dnd-kit/core'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TaskCard } from './task-card'
import { type Task, type TaskStatus } from '../../data'

export function KanbanColumn({
  status,
  label,
  accent,
  tasks,
  onSelect,
  selectedId,
  onAddTask,
}: {
  status: TaskStatus
  label: string
  accent: string
  tasks: Task[]
  onSelect: (t: Task) => void
  selectedId?: string
  onAddTask?: () => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'w-[290px] flex-shrink-0 flex flex-col rounded-md border-t-2 bg-muted/30 h-full',
        accent,
        isOver && 'bg-accent/60 ring-2 ring-primary/20',
      )}
    >
      <div className="px-3 py-2 flex items-center gap-2 border-b border-border/60">
        <span className="text-mini font-semibold">{label}</span>
        <span className="text-[11px] text-muted-foreground text-mono-num tabular-nums bg-background px-1.5 rounded">
          {tasks.length}
        </span>
        <button
          onClick={onAddTask}
          className="ml-auto w-5 h-5 rounded hover:bg-accent flex items-center justify-center text-muted-foreground"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
      <ScrollArea className="flex-1 min-h-0 p-2">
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
