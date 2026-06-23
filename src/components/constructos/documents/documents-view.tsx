'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { Plus, Search, Upload, Folder } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { DOC_FOLDERS, DOC_FILES, type DocFile, type DocFolder } from '../data'

import { FolderNode } from './components/folder-node'
import { FilePreviewPanel } from './components/file-preview-panel'
import { FolderPreviewPanel } from './components/folder-preview-panel'
import { EXT_ICONS } from './components/constants'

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
            <span className="text-sm font-bold">Cây thư mục</span>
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
                      const iconConfig = EXT_ICONS[file.ext as keyof typeof EXT_ICONS] || { Icon: Folder, color: 'text-muted-foreground' }
                      const Icon = iconConfig.Icon
                      const color = iconConfig.color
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
                          const iconConfig = EXT_ICONS[file.ext as keyof typeof EXT_ICONS] || { Icon: Folder, color: 'text-muted-foreground' }
                          const Icon = iconConfig.Icon
                          const color = iconConfig.color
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
