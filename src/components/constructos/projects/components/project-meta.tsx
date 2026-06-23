import React from 'react'

export function ProjectMeta({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground flex items-center gap-1">{icon} {label}</div>
      <div className="text-mini font-medium text-mono-num mt-0.5">{value}</div>
    </div>
  )
}
