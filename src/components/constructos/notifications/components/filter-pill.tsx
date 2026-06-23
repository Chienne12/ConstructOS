import { cn } from '@/lib/utils'

export function FilterPill({
  active,
  onClick,
  label,
  tone,
}: {
  active: boolean
  onClick: () => void
  label: string
  tone?: 'danger'
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'btn-compact inline-flex items-center gap-1 px-2 rounded border text-mini',
        active
          ? tone === 'danger' ? 'bg-danger/10 text-danger border-danger/30' : 'bg-primary text-primary-foreground border-primary'
          : 'bg-background text-muted-foreground border-border hover:bg-accent',
      )}
    >
      {label}
    </button>
  )
}
