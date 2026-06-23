import { CloudSun } from 'lucide-react'

export function HeaderWeather() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground pl-1.5">
      <CloudSun className="w-4 h-4 text-amber-500 animate-pulse" />
      <span className="font-medium text-foreground text-xs md:text-sm">29°C</span>
      <span className="text-xs text-muted-foreground/70 hidden sm:inline">Hà Nội · Nắng nhẹ</span>
    </div>
  )
}
