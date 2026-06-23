import { cn } from '@/lib/utils'
import { ChevronRight, FolderOpen, Folder } from 'lucide-react'
import { DOC_FOLDERS, type DocFolder } from '../../data'

export function FolderNode({
  folder,
  level,
  selected,
  onSelect,
  expanded,
  onToggle,
}: {
  folder: DocFolder
  level: number
  selected: string
  onSelect: (id: string) => void
  expanded: Set<string>
  onToggle: (id: string) => void
}) {
  const children = DOC_FOLDERS.filter((f) => f.parentId === folder.id)
  const hasChildren = children.length > 0
  const isOpen = expanded.has(folder.id)
  const isSelected = selected === folder.id

  return (
    <div>
      <button
        onClick={() => onSelect(folder.id)}
        className={cn(
          'w-full flex items-center gap-1.5 px-1.5 py-1.5 rounded text-sm hover:bg-accent/60',
          isSelected && 'bg-primary/10 text-primary hover:bg-primary/15 font-medium',
          folder.custom && 'text-warning/90',
        )}
        style={{ paddingLeft: 6 + level * 12 }}
      >
        {hasChildren ? (
          <span
            onClick={(e) => {
              e.stopPropagation()
              onToggle(folder.id)
            }}
            className="w-4 h-4 flex items-center justify-center text-muted-foreground"
          >
            {isOpen ? <ChevronRight className="w-3.5 h-3.5 rotate-90" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </span>
        ) : (
          <span className="w-4 h-4" />
        )}
        {isOpen && hasChildren ? (
          <FolderOpen className={cn('w-4 h-4 flex-shrink-0', folder.custom ? 'text-warning' : 'text-warning/80')} />
        ) : (
          <Folder className={cn('w-4 h-4 flex-shrink-0', folder.custom ? 'text-warning' : 'text-warning/80')} />
        )}
        <span className="flex-1 text-left truncate">{folder.name}</span>
      </button>
      {hasChildren &&
        isOpen &&
        children.map((child) => (
          <FolderNode
            key={child.id}
            folder={child}
            level={level + 1}
            selected={selected}
            onSelect={onSelect}
            expanded={expanded}
            onToggle={onToggle}
          />
        ))}
    </div>
  )
}
