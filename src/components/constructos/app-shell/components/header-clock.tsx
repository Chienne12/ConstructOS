import { useState, useEffect } from 'react'
import { Clock } from 'lucide-react'

export function HeaderClock() {
  const [time, setTime] = useState<Date | null>(null)

  useEffect(() => {
    setTime(new Date())
    const timer = setInterval(() => {
      setTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  if (!time) return null

  const timeStr = time.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })

  const dateStr = time.toLocaleDateString('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  })

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground border-r border-border pr-3 h-5">
      <Clock className="w-4 h-4 text-primary" />
      <span className="font-semibold text-foreground tabular-nums">{timeStr}</span>
      <span className="text-xs text-muted-foreground/60 hidden md:inline">|</span>
      <span className="text-xs text-muted-foreground/80 hidden md:inline">{dateStr}</span>
    </div>
  )
}
