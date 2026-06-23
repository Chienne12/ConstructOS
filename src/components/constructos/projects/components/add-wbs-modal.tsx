import React from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { USERS, type WBNode } from '../../data'

interface AddWbsModalProps {
  newWbs: {
    name: string
    type: 'phase' | 'item' | 'task'
    progress: string
    startDate: string
    endDate: string
    assigneeId: string
    isCritical: boolean
  }
  setNewWbs: React.Dispatch<React.SetStateAction<{
    name: string
    type: 'phase' | 'item' | 'task'
    progress: string
    startDate: string
    endDate: string
    assigneeId: string
    isCritical: boolean
  }>>
  parentWbsNode: WBNode | null
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
}

export function AddWbsModal({
  newWbs,
  setNewWbs,
  parentWbsNode,
  onClose,
  onSubmit,
}: AddWbsModalProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
      <form
        onSubmit={onSubmit}
        className="bg-card border border-border p-5 rounded-xl shadow-xl max-w-md w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150 space-y-4 text-left"
      >
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div>
            <h3 className="text-sm font-bold text-foreground">Thêm hạng mục/công việc WBS</h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {parentWbsNode ? `Nút cha: ${parentWbsNode.name}` : 'Thêm nút cấp 1 (Giai đoạn)'}
            </p>
          </div>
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
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">TÊN HẠNG MỤC / CÔNG VIỆC *</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Thi công dầm sàn T15, Phê duyệt thiết kế..."
              value={newWbs.name}
              onChange={(e) => setNewWbs({ ...newWbs, name: e.target.value })}
              className="w-full h-8 px-2.5 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">LOẠI NÚT</label>
              <select
                value={newWbs.type}
                onChange={(e) => setNewWbs({ ...newWbs, type: e.target.value as 'phase' | 'item' | 'task' })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {!parentWbsNode && <option value="phase">Giai đoạn (Phase)</option>}
                {parentWbsNode && parentWbsNode.type === 'phase' && <option value="item">Hạng mục con (Item)</option>}
                {parentWbsNode && parentWbsNode.type === 'item' && <option value="task">Công việc chi tiết (Task)</option>}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">TIẾN ĐỘ (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={newWbs.progress}
                onChange={(e) => setNewWbs({ ...newWbs, progress: e.target.value })}
                className="w-full h-8 px-2.5 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGÀY BẮT ĐẦU</label>
              <input
                type="date"
                value={newWbs.startDate}
                onChange={(e) => setNewWbs({ ...newWbs, startDate: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGÀY KẾT THÚC</label>
              <input
                type="date"
                value={newWbs.endDate}
                onChange={(e) => setNewWbs({ ...newWbs, endDate: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGƯỜI PHỤ TRÁCH</label>
              <select
                value={newWbs.assigneeId}
                onChange={(e) => setNewWbs({ ...newWbs, assigneeId: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">-- Chưa gán ai --</option>
                {USERS.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.title})</option>
                ))}
              </select>
            </div>
            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newWbs.isCritical}
                  onChange={(e) => setNewWbs({ ...newWbs, isCritical: e.target.checked })}
                  className="rounded border-input text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                />
                <span className="text-[11px] font-semibold text-danger">Thuộc Đường găng (Critical)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button type="submit" size="sm">
            Thêm hạng mục
          </Button>
        </div>
      </form>
    </div>
  )
}
