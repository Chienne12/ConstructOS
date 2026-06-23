import React from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { USERS } from '../../data'
import { cn } from '@/lib/utils'

interface CreateProjectModalProps {
  newProject: {
    name: string
    location: string
    description: string
    startDate: string
    endDate: string
    contractValue: string
    pm: string
    avatarColor: string
  }
  setNewProject: React.Dispatch<React.SetStateAction<{
    name: string
    location: string
    description: string
    startDate: string
    endDate: string
    contractValue: string
    pm: string
    avatarColor: string
  }>>
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
}

export function CreateProjectModal({
  newProject,
  setNewProject,
  onClose,
  onSubmit,
}: CreateProjectModalProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
      <form
        onSubmit={onSubmit}
        className="bg-card border border-border p-5 rounded-xl shadow-xl max-w-md w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150 space-y-4 text-left"
      >
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h3 className="text-sm font-bold text-foreground">Tạo dự án mới</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-mini">
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">TÊN DỰ ÁN *</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Cầu Rồng - Giai đoạn 2"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              className="w-full h-8 px-2.5 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">ĐỊA ĐIỂM</label>
            <input
              type="text"
              placeholder="Ví dụ: Hải Châu, Đà Nẵng"
              value={newProject.location}
              onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
              className="w-full h-8 px-2.5 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGÀY BẮT ĐẦU</label>
              <input
                type="date"
                value={newProject.startDate}
                onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGÀY KẾT THÚC</label>
              <input
                type="date"
                value={newProject.endDate}
                onChange={(e) => setNewProject({ ...newProject, endDate: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">GIÁ TRỊ HỢP ĐỒNG (VND)</label>
              <input
                type="number"
                placeholder="Ví dụ: 12000000000"
                value={newProject.contractValue}
                onChange={(e) => setNewProject({ ...newProject, contractValue: e.target.value })}
                className="w-full h-8 px-2.5 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">PM PHỤ TRÁCH</label>
              <select
                value={newProject.pm}
                onChange={(e) => setNewProject({ ...newProject, pm: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {USERS.filter(u => u.role === 'PM' || u.role === 'Admin').map(u => (
                  <option key={u.id} value={u.name}>{u.name} ({u.title})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">MÔ TẢ DỰ ÁN</label>
            <textarea
              placeholder="Nhập mô tả ngắn gọn..."
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              className="w-full h-16 p-2 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">MÀU ĐẠI DIỆN</label>
            <div className="flex gap-2.5">
              {['#0d9488', '#c2410c', '#be185d', '#15803d', '#7c3aed', '#0284c7'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewProject({ ...newProject, avatarColor: c })}
                  className={cn(
                    "w-6 h-6 rounded-full border-2",
                    newProject.avatarColor === c ? "border-foreground" : "border-transparent"
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button type="submit" size="sm">
            Tạo dự án mới
          </Button>
        </div>
      </form>
    </div>
  )
}
