export function SettingRow({
  label,
  desc,
  children,
}: {
  label: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-2 text-left">
      <div className="flex-1 min-w-0">
        <div className="text-mini font-medium">{label}</div>
        <div className="text-[11px] text-muted-foreground leading-snug">{desc}</div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {children}
      </div>
    </div>
  )
}
