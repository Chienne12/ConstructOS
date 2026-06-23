import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function FilterDropdown({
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
          <div className="absolute left-0 z-50 mt-1 min-w-[200px] max-w-[280px] rounded-md border border-border bg-popover shadow-md py-1 max-h-[300px] overflow-y-auto">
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
