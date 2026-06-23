import { Folder, X, FolderOpen, Download } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { DOC_FOLDERS, DOC_FILES, type DocFolder } from '../../data'

export function FolderPreviewPanel({
  folder,
  onOpen,
  onClose,
}: {
  folder: DocFolder
  onOpen: () => void
  onClose: () => void
}) {
  const childFolders = DOC_FOLDERS.filter((f) => f.parentId === folder.id)
  const childFiles = DOC_FILES.filter((f) => f.folderId === folder.id)
  const totalSizeMB = childFiles.reduce((acc, f) => acc + f.sizeMB, 0)

  return (
    <aside className="w-[380px] flex-shrink-0 border-l border-border bg-background flex flex-col animate-in slide-in-from-right duration-200">
      <div className="px-3 py-2 border-b border-border flex items-center gap-2">
        <Folder className="w-4 h-4 text-warning" />
        <span className="text-mini font-medium truncate flex-1">{folder.name}</span>
        <button onClick={onClose} className="w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Icon Preview Area */}
          <div className="aspect-[4/3] rounded-md border border-border bg-muted/30 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
            <Folder className="w-20 h-20 text-warning/80 opacity-60" />
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-background/80 text-muted-foreground uppercase">
              Thư mục
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Button size="sm" className="btn-compact flex-1" onClick={onOpen}>
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Mở thư mục</span>
            </Button>
            <Button variant="outline" size="sm" className="btn-compact flex-1">
              <Download className="w-3.5 h-3.5" />
              <span>Tải xuống ZIP</span>
            </Button>
          </div>

          {/* Meta Info */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-mini pt-1">
            <Meta label="Loại thư mục">
              <span>{folder.custom ? 'Tùy chỉnh (QC)' : 'Hệ thống'}</span>
            </Meta>
            <Meta label="Đường dẫn">
              <span className="truncate">/{folder.name}</span>
            </Meta>
            <Meta label="Thư mục con">
              <span className="text-mono-num font-semibold">{childFolders.length}</span>
            </Meta>
            <Meta label="Số lượng tệp">
              <span className="text-mono-num font-semibold">{childFiles.length} tệp</span>
            </Meta>
            <Meta label="Tổng kích thước" full>
              <span className="text-mono-num font-semibold">{totalSizeMB.toFixed(1)} MB</span>
            </Meta>
          </div>

          {/* Activity Log */}
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">
              Hoạt động gần đây
            </div>
            <div className="space-y-2 text-mini">
              <div className="flex items-start gap-2 p-1.5 rounded hover:bg-accent/40">
                <span className="text-emerald-500 font-bold">●</span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-foreground">Thư mục được đồng bộ</p>
                  <p className="text-[10px] text-muted-foreground">Bởi Hệ thống · 1 ngày trước</p>
                </div>
              </div>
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
