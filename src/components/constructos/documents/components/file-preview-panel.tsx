import { useState } from 'react'
import { cn } from '@/lib/utils'
import {
  X,
  ZoomOut,
  ZoomIn,
  RotateCw,
  Download,
  Tag as TagIcon,
  History,
} from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { fmtDate, type DocFile } from '../../data'
import { EXT_ICONS, DOC_STATUS_LABELS, DOC_STATUS_STYLES } from './constants'

export function FilePreviewPanel({ file, onClose }: { file: DocFile; onClose: () => void }) {
  const { Icon, color } = EXT_ICONS[file.ext as keyof typeof EXT_ICONS] || { Icon: TagIcon, color: 'text-muted-foreground' }
  const [zoom, setZoom] = useState(100)
  const [, setRotation] = useState(0)

  return (
    <aside className="w-[380px] flex-shrink-0 border-l border-border bg-background flex flex-col">
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <Icon className={cn('w-4 h-4', color)} />
        <span className="text-mini font-medium truncate flex-1">{file.name}</span>
        <button onClick={onClose} className="w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3">
          {/* Preview area */}
          <div className="aspect-[4/3] rounded-md border border-border bg-muted/30 flex items-center justify-center relative overflow-hidden">
            <Icon className={cn('w-20 h-20', color, 'opacity-40')} />
            <span className="absolute bottom-2 right-2 text-[10px] px-1.5 py-0.5 rounded bg-background/80 text-muted-foreground uppercase">
              {file.ext} · {file.sizeMB} MB
            </span>
          </div>

          {/* Viewer controls */}
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="btn-compact" onClick={() => setZoom((z) => Math.max(50, z - 25))}>
              <ZoomOut className="w-3 h-3" />
            </Button>
            <span className="text-mini text-mono-num w-12 text-center tabular-nums">{zoom}%</span>
            <Button variant="outline" size="sm" className="btn-compact" onClick={() => setZoom((z) => Math.min(200, z + 25))}>
              <ZoomIn className="w-3 h-3" />
            </Button>
            <Button variant="outline" size="sm" className="btn-compact ml-1" onClick={() => setRotation((r) => r + 90)}>
              <RotateCw className="w-3 h-3" />
            </Button>
            <Button variant="outline" size="sm" className="btn-compact ml-auto">
              <Download className="w-3 h-3" />
              <span className="hidden sm:inline">Tải xuống</span>
            </Button>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-mini pt-1">
            <Meta label="Phiên bản">
              <span className="text-mono-num">v{file.version}</span>
            </Meta>
            <Meta label="Trạng thái">
              <span className={cn('inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border', DOC_STATUS_STYLES[file.status as keyof typeof DOC_STATUS_STYLES])}>
                {DOC_STATUS_LABELS[file.status as keyof typeof DOC_STATUS_LABELS]}
              </span>
            </Meta>
            <Meta label="Kích thước">
              <span className="text-mono-num">{file.sizeMB} MB</span>
            </Meta>
            <Meta label="Định dạng">
              <span className="uppercase">{file.ext}</span>
            </Meta>
            <Meta label="Người tải lên" full>
              <span>{file.uploadedBy}</span>
            </Meta>
            <Meta label="Thời điểm" full>
              <span className="text-mono-num">{fmtDate(file.uploadedAt)}</span>
            </Meta>
            {file.wbsId && (
              <Meta label="Hạng mục WBS" full>
                <span className="text-mono-num">{file.wbsId}</span>
              </Meta>
            )}
          </div>

          {/* Tags */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
              <TagIcon className="w-2.5 h-2.5" /> Thẻ
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {file.tags.map((t) => (
                <Badge key={t} variant="secondary" className="text-[11px]">{t}</Badge>
              ))}
            </div>
          </div>

          {/* Version history */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
              <History className="w-2.5 h-2.5" /> Lịch sử phiên bản
            </div>
            <div className="space-y-1">
              {Array.from({ length: file.version }).reverse().map((_, i) => {
                const v = file.version - i
                return (
                  <div key={v} className="flex items-center gap-2 text-mini p-1.5 rounded hover:bg-accent/50">
                    <span className="text-mono-num text-[11px] tabular-nums w-8">v{v}</span>
                    <span className="text-muted-foreground text-[11px]">{file.uploadedBy}</span>
                    <span className="ml-auto text-[11px] text-muted-foreground text-mono-num">
                      {fmtDate(file.uploadedAt)}
                    </span>
                    {v === file.version && (
                      <span className="text-[10px] px-1 py-0.5 rounded bg-success/10 text-success font-medium">Hiện tại</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  )
}

function Meta({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <div className="text-[11px] text-muted-foreground mb-0.5">{label}</div>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  )
}
