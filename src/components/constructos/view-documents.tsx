'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  FileText,
  FileImage,
  FileSpreadsheet,
  FileVideo,
  File as FileIcon,
  Folder,
  FolderOpen,
  Plus,
  Search,
  Upload,
  Download,
  Eye,
  RotateCw,
  ZoomIn,
  ZoomOut,
  History,
  Tag as TagIcon,
  ChevronRight,
  X,
} from 'lucide-react'
import {
  DOC_FOLDERS,
  DOC_FILES,
  fmtDate,
  fmtRelative,
  type DocFile,
  type DocFolder,
} from './data'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar } from './ui-bits'

const EXT_ICONS = {
  pdf: { Icon: FileText, color: 'text-danger' },
  dwg: { Icon: FileImage, color: 'text-info' },
  dxf: { Icon: FileImage, color: 'text-info' },
  docx: { Icon: FileText, color: 'text-primary' },
  xlsx: { Icon: FileSpreadsheet, color: 'text-success' },
  jpg: { Icon: FileImage, color: 'text-warning' },
  png: { Icon: FileImage, color: 'text-warning' },
  mp4: { Icon: FileVideo, color: 'text-purple-600' },
} as const

const DOC_STATUS_LABELS = {
  draft: 'Nháp',
  reviewing: 'Đang duyệt',
  published: 'Đã phát hành',
  replaced: 'Đã thay thế',
} as const

const DOC_STATUS_STYLES = {
  draft: 'bg-muted text-muted-foreground border-border',
  reviewing: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  published: 'bg-success/10 text-success border-success/20',
  replaced: 'bg-muted/50 text-muted-foreground/70 border-border line-through',
} as const

export function DocumentsView() {
  const [selectedFolder, setSelectedFolder] = useState<string>('f2b')
  const [selectedFile, setSelectedFile] = useState<DocFile | null>(DOC_FILES[0])
  const [selectedSubfolderId, setSelectedSubfolderId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['f2']))

  function toggleFolder(id: string) {
    setExpandedFolders((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const files = useMemo(() => {
    let list = DOC_FILES.filter((f) => f.folderId === selectedFolder)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = DOC_FILES.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.tags.some((t) => t.toLowerCase().includes(q)),
      )
    }
    return list
  }, [selectedFolder, search])

  const folder = DOC_FOLDERS.find((f) => f.id === selectedFolder)

  const subfolders = useMemo(() => {
    return DOC_FOLDERS.filter((f) => f.parentId === selectedFolder)
  }, [selectedFolder])

  const breadcrumbs = useMemo(() => {
    const list: DocFolder[] = []
    let curr = folder
    while (curr) {
      list.unshift(curr)
      const parentId = curr.parentId
      curr = parentId ? DOC_FOLDERS.find((f) => f.id === parentId) : undefined
    }
    return list
  }, [folder])

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2">
        <h1 className="text-base font-semibold">Tài liệu & Hồ sơ</h1>
        <span className="text-mini text-muted-foreground">· 12 tệp · 268 MB</span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm toàn văn…"
              className="btn-compact pl-7 pr-2 rounded border border-border bg-background text-mini w-[200px] focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <Button size="sm" className="btn-compact">
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tải lên</span>
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Folder tree */}
        <div className="w-[240px] flex-shrink-0 border-r border-border flex flex-col">
          <div className="px-3 py-2 border-b border-border flex items-center justify-between">
            <span className="text-mini font-semibold">Cây thư mục</span>
            <button className="w-5 h-5 rounded hover:bg-accent flex items-center justify-center text-muted-foreground" title="Tạo thư mục tùy chỉnh">
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-0.5">
              {DOC_FOLDERS.filter((f) => !f.parentId).map((folder) => (
                <FolderNode
                  key={folder.id}
                  folder={folder}
                  level={0}
                  selected={selectedFolder}
                  onSelect={(id) => {
                    setSelectedFolder(id)
                    setSelectedFile(null)
                    setSelectedSubfolderId(null)
                  }}
                  expanded={expandedFolders}
                  onToggle={toggleFolder}
                />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* File and Folder explorer view */}
        <div className="flex-1 flex flex-col min-w-0 bg-background">
          {/* Breadcrumb Navigation Header */}
          <div className="px-4 py-2 border-b border-border flex items-center gap-1.5 flex-wrap bg-background">
            <button 
              onClick={() => {
                setSelectedFolder('')
                setSelectedFile(null)
                setSelectedSubfolderId(null)
              }} 
              className={cn(
                "text-mini transition-colors flex items-center gap-1 font-medium",
                !selectedFolder
                  ? "font-semibold text-foreground cursor-default"
                  : "text-muted-foreground hover:text-foreground"
              )}
              disabled={!selectedFolder}
            >
              Tài liệu
            </button>
            {breadcrumbs.map((b, i) => (
              <span key={b.id} className="flex items-center gap-1.5 text-mini">
                <span className="text-muted-foreground/40 font-normal">/</span>
                <button
                  onClick={() => {
                    setSelectedFolder(b.id)
                    setSelectedFile(null)
                    setSelectedSubfolderId(null)
                  }}
                  className={cn(
                    "transition-colors",
                    i === breadcrumbs.length - 1
                      ? "font-semibold text-foreground cursor-default"
                      : "text-muted-foreground hover:text-foreground font-medium"
                  )}
                  disabled={i === breadcrumbs.length - 1}
                >
                  {b.name}
                </button>
              </span>
            ))}
            <span className="text-[11px] text-muted-foreground ml-auto bg-muted/60 px-2 py-0.5 rounded-full font-medium">
              {subfolders.length} thư mục · {files.length} tệp
            </span>
          </div>

          <ScrollArea className="flex-1 bg-muted/5">
            <div className="p-4 space-y-6">
              {search.trim() ? (
                // Search Results Grid
                <div>
                  <h2 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Kết quả tìm kiếm ({files.length})
                  </h2>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-4">
                    {files.map((file) => {
                      const { Icon, color } = EXT_ICONS[file.ext]
                      const isSelected = selectedFile?.id === file.id
                      return (
                        <button
                          key={file.id}
                          onClick={() => {
                            setSelectedFile(file)
                            setSelectedSubfolderId(null)
                          }}
                          className={cn(
                            "group bg-background border rounded-xl p-4 flex flex-col items-center text-center justify-center gap-2.5 hover:bg-accent/40 cursor-pointer shadow-sm hover:shadow transition-all duration-200 relative select-none w-full",
                            isSelected
                              ? "ring-2 ring-primary bg-primary/5 border-primary/30"
                              : "border-border"
                          )}
                        >
                          <Icon className={cn("w-12 h-12 flex-shrink-0 transition-transform group-hover:scale-105 duration-200", color)} />
                          <span className="font-semibold text-mini text-foreground line-clamp-2 w-full h-8 leading-4" title={file.name}>
                            {file.name}
                          </span>
                          <span className="text-[10px] text-muted-foreground uppercase font-medium">
                            v{file.version} · {file.sizeMB} MB
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {files.length === 0 && (
                    <div className="py-12 text-center text-mini text-muted-foreground">
                      Không tìm thấy tệp nào khớp với từ khóa
                    </div>
                  )}
                </div>
              ) : (
                // Normal Folder Grid View
                <>
                  {/* Folders Section */}
                  {subfolders.length > 0 && (
                    <div>
                      <h2 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                        Thư mục con ({subfolders.length})
                      </h2>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-4">
                        {subfolders.map((sub) => {
                          const isSelected = selectedSubfolderId === sub.id
                          const childFoldersCount = DOC_FOLDERS.filter((f) => f.parentId === sub.id).length
                          const childFilesCount = DOC_FILES.filter((f) => f.folderId === sub.id).length
                          const itemDesc = childFoldersCount > 0 
                            ? `${childFoldersCount} mục con` 
                            : `${childFilesCount} tệp`

                          return (
                            <button
                              key={sub.id}
                              onClick={() => {
                                setSelectedSubfolderId(sub.id)
                                setSelectedFile(null)
                              }}
                              onDoubleClick={() => {
                                setSelectedFolder(sub.id)
                                setSelectedSubfolderId(null)
                                setSelectedFile(null)
                              }}
                              className={cn(
                                "group bg-background border rounded-xl p-4 flex flex-col items-center text-center justify-center gap-2.5 hover:bg-accent/40 cursor-pointer shadow-sm hover:shadow transition-all duration-200 relative select-none w-full",
                                isSelected
                                  ? "ring-2 ring-primary bg-primary/5 border-primary/30"
                                  : "border-border"
                              )}
                            >
                              <Folder className="w-12 h-12 text-warning/80 flex-shrink-0 transition-transform group-hover:scale-105 duration-200" />
                              <span className="font-semibold text-mini text-foreground line-clamp-1 w-full" title={sub.name}>
                                {sub.name}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-medium">
                                {itemDesc}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Files Section */}
                  {files.length > 0 && (
                    <div>
                      <h2 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                        Tệp tin ({files.length})
                      </h2>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-4">
                        {files.map((file) => {
                          const { Icon, color } = EXT_ICONS[file.ext]
                          const isSelected = selectedFile?.id === file.id
                          return (
                            <button
                              key={file.id}
                              onClick={() => {
                                setSelectedFile(file)
                                setSelectedSubfolderId(null)
                              }}
                              className={cn(
                                "group bg-background border rounded-xl p-4 flex flex-col items-center text-center justify-center gap-2.5 hover:bg-accent/40 cursor-pointer shadow-sm hover:shadow transition-all duration-200 relative select-none w-full",
                                isSelected
                                  ? "ring-2 ring-primary bg-primary/5 border-primary/30"
                                  : "border-border"
                              )}
                            >
                              <Icon className={cn("w-12 h-12 flex-shrink-0 transition-transform group-hover:scale-105 duration-200", color)} />
                              <span className="font-semibold text-mini text-foreground line-clamp-2 w-full h-8 leading-4" title={file.name}>
                                {file.name}
                              </span>
                              <span className="text-[10px] text-muted-foreground uppercase font-medium">
                                v{file.version} · {file.sizeMB} MB
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {subfolders.length === 0 && files.length === 0 && (
                    <div className="py-20 flex flex-col items-center justify-center text-center gap-3 text-muted-foreground">
                      <Folder className="w-16 h-16 opacity-30" />
                      <p className="text-mini font-medium">Thư mục này trống</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Preview panel */}
        {selectedFile && (
          <FilePreviewPanel file={selectedFile} onClose={() => setSelectedFile(null)} />
        )}
        {selectedSubfolderId && (() => {
          const sub = DOC_FOLDERS.find(f => f.id === selectedSubfolderId)
          if (!sub) return null
          return (
            <FolderPreviewPanel
              folder={sub}
              onOpen={() => {
                setSelectedFolder(sub.id)
                setSelectedSubfolderId(null)
                setSelectedFile(null)
              }}
              onClose={() => setSelectedSubfolderId(null)}
            />
          )
        })()}
      </div>
    </div>
  )
}

// ============================================================================
// FOLDER TREE NODE
// ============================================================================

function FolderNode({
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
          'w-full flex items-center gap-1.5 px-1.5 py-1 rounded text-mini hover:bg-accent/60',
          isSelected && 'bg-primary/10 text-primary hover:bg-primary/15',
          folder.custom && 'text-warning/90',
        )}
        style={{ paddingLeft: 6 + level * 12 }}
      >
        {hasChildren ? (
          <span onClick={(e) => { e.stopPropagation(); onToggle(folder.id) }} className="w-3 h-3 flex items-center justify-center text-muted-foreground">
            {isOpen ? <ChevronRight className="w-3 h-3 rotate-90" /> : <ChevronRight className="w-3 h-3" />}
          </span>
        ) : (
          <span className="w-3 h-3" />
        )}
        {isOpen && hasChildren ? (
          <FolderOpen className={cn('w-3.5 h-3.5 flex-shrink-0', folder.custom ? 'text-warning' : 'text-warning/80')} />
        ) : (
          <Folder className={cn('w-3.5 h-3.5 flex-shrink-0', folder.custom ? 'text-warning' : 'text-warning/80')} />
        )}
        <span className="flex-1 text-left truncate">{folder.name}</span>
      </button>
      {hasChildren && isOpen && children.map((child) => (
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

// ============================================================================
// FILE PREVIEW PANEL
// ============================================================================

function FilePreviewPanel({ file, onClose }: { file: DocFile; onClose: () => void }) {
  const { Icon, color } = EXT_ICONS[file.ext]
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)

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
              <span className={cn('inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border', DOC_STATUS_STYLES[file.status])}>
                {DOC_STATUS_LABELS[file.status]}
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

function FolderPreviewPanel({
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
