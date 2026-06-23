import { useMemo, useState } from 'react'
import { X, Eye, GitBranch, Users, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  PROJECTS,
  USERS,
  WBS_BY_PROJECT,
  flattenWBS,
  type Task,
  type TaskKind,
  type Priority,
  type TaskStatus,
  type User as AppUser,
} from '../../data'

export function CreateTaskModal({
  onClose,
  onSubmit,
  defaultStatus = 'todo',
  defaultKind = 'assigned',
  currentUser,
}: {
  onClose: () => void
  onSubmit: (task: Task) => void
  defaultStatus?: TaskStatus
  defaultKind?: TaskKind
  currentUser: AppUser
}) {
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    projectId: PROJECTS[0].id,
    wbsId: '',
    priority: 'normal' as Priority,
    kind: defaultKind as TaskKind,
    assigneeIds: defaultKind === 'personal' ? [currentUser.id] : [] as string[],
    watcherIds: [] as string[],
    startDate: '2026-06-22',
    dueDate: '2026-06-30',
    tags: '',
  })

  const [error, setError] = useState<string | null>(null)

  // Flatten WBS tree for the selected project — for dropdown options
  const wbsOptions = useMemo(() => {
    const tree = WBS_BY_PROJECT[newTask.projectId]
    if (!tree) return []
    return flattenWBS(tree)
  }, [newTask.projectId])

  function handleProjectChange(projectId: string) {
    // Reset WBS selection when project changes
    setNewTask((prev) => ({ ...prev, projectId, wbsId: '' }))
  }

  function handleKindChange(kind: TaskKind) {
    setNewTask((prev) => ({
      ...prev,
      kind,
      // Auto-assign to current user and clear watchers if personal task
      assigneeIds: kind === 'personal' ? [currentUser.id] : [],
      watcherIds: kind === 'personal' ? [] : prev.watcherIds,
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    
    if (!newTask.title.trim()) {
      setError('Tiêu đề công việc là bắt buộc')
      return
    }
    
    if (new Date(newTask.dueDate) < new Date(newTask.startDate)) {
      setError('Hạn chót phải lớn hơn hoặc bằng ngày bắt đầu')
      return
    }

    const taskObj: Task = {
      id: 't_' + Date.now(),
      title: newTask.title,
      description: newTask.description,
      status: defaultStatus,
      priority: newTask.priority,
      kind: newTask.kind,
      projectId: newTask.projectId,
      projectName: PROJECTS.find((p) => p.id === newTask.projectId)?.name || '',
      wbsId: newTask.wbsId || undefined,
      assigneeIds: newTask.assigneeIds.length > 0 ? newTask.assigneeIds : [currentUser.id],
      watcherIds: newTask.watcherIds,
      startDate: newTask.startDate,
      dueDate: newTask.dueDate,
      tags: newTask.tags ? newTask.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      attachments: 0,
      comments: 0,
      createdBy: currentUser.id,
      activities: [
        {
          id: 'act_' + Date.now(),
          action: 'Tạo công việc',
          actorName: currentUser.name,
          at: new Date().toISOString(),
        }
      ],
      commentsList: []
    }

    onSubmit(taskObj)
    onClose()
  }

  // Users not already selected as assignees — available for watchers
  const availableWatchers = USERS.filter((u) => !newTask.assigneeIds.includes(u.id))

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border p-5 rounded-xl shadow-xl max-w-lg w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150 space-y-4 text-left max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h3 className="text-sm font-bold text-foreground">Tạo công việc mới</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="text-[11px] text-danger bg-danger/10 border border-danger/25 px-2.5 py-1.5 rounded-md font-medium animate-in fade-in slide-in-from-top-1 duration-200">
            ⚠️ {error}
          </div>
        )}

        <div className="space-y-3 text-mini">
          {/* TIÊU ĐỀ */}
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">TIÊU ĐỀ CÔNG VIỆC *</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Rà soát bản vẽ MEP tháp A..."
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className="w-full h-8 px-2.5 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* LOẠI CÔNG VIỆC */}
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">LOẠI CÔNG VIỆC</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleKindChange('assigned')}
                className={cn(
                  'h-8 px-3 rounded border text-mini font-medium flex items-center justify-center gap-1.5 transition-all',
                  newTask.kind === 'assigned'
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-background border-input text-muted-foreground hover:text-foreground'
                )}
              >
                <Users className="w-3.5 h-3.5" />
                Công việc dự án
              </button>
              <button
                type="button"
                onClick={() => handleKindChange('personal')}
                className={cn(
                  'h-8 px-3 rounded border text-mini font-medium flex items-center justify-center gap-1.5 transition-all',
                  newTask.kind === 'personal'
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-background border-input text-muted-foreground hover:text-foreground'
                )}
              >
                <User className="w-3.5 h-3.5" />
                Ghi chú cá nhân
              </button>
            </div>
          </div>

          {/* DỰ ÁN */}
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">DỰ ÁN LIÊN KẾT</label>
            <select
              value={newTask.projectId}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {PROJECTS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* HẠNG MỤC WBS CHA — chỉ dùng cho công việc dự án */}
          {newTask.kind !== 'personal' && (
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">
                <span className="inline-flex items-center gap-1">
                  <GitBranch className="w-3 h-3" />
                  HẠNG MỤC WBS CHA
                </span>
              </label>
              {wbsOptions.length > 0 ? (
                <select
                  value={newTask.wbsId}
                  onChange={(e) => setNewTask({ ...newTask, wbsId: e.target.value })}
                  className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">— Không liên kết WBS —</option>
                  {wbsOptions.map((node) => (
                    <option key={node.id} value={node.id}>
                      {'  '.repeat(node.depth)}{node.depth > 0 ? '└ ' : ''}{node.name} ({node.id})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-[11px] text-muted-foreground italic py-1.5 px-2 border border-dashed border-border rounded bg-muted/30">
                  Dự án này chưa có cấu trúc WBS
                </div>
              )}
              {newTask.wbsId && (
                <p className="text-[10px] text-muted-foreground mt-1">
                  📍 {wbsOptions.find(n => n.id === newTask.wbsId)?.fullPath}
                </p>
              )}
            </div>
          )}

          {/* ĐỘ ƯU TIÊN */}
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">ĐỘ ƯU TIÊN</label>
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Priority })}
              className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="critical">Rất quan trọng / Khẩn cấp</option>
              <option value="high">Quan trọng</option>
              <option value="normal">Bình thường</option>
              <option value="low">Thấp</option>
            </select>
          </div>

          {/* NGÀY */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGÀY BẮT ĐẦU</label>
              <input
                type="date"
                value={newTask.startDate}
                onChange={(e) => setNewTask({ ...newTask, startDate: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">HẠN CHÓT</label>
              <input
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                className="w-full h-8 px-2 rounded border border-input bg-background focus:outline-none focus:ring-1 focus:ring-primary text-mono-num"
              />
            </div>
          </div>

          {/* NGƯỜI THỰC HIỆN — chỉ hiển thị chọn cho Công việc dự án. Cá nhân tự gán cho chính mình */}
          {newTask.kind !== 'personal' ? (
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGƯỜI THỰC HIỆN</label>
              <div className="space-y-1.5 max-h-[100px] overflow-y-auto border border-border bg-background rounded p-2">
                {USERS.map((u) => (
                  <label key={u.id} className="flex items-center gap-2 cursor-pointer select-none text-muted-foreground hover:text-foreground">
                    <input
                      type="checkbox"
                      checked={newTask.assigneeIds.includes(u.id)}
                      onChange={(e) => {
                        const checked = e.target.checked
                        setNewTask((prev) => ({
                          ...prev,
                          assigneeIds: checked
                            ? [...prev.assigneeIds, u.id]
                            : prev.assigneeIds.filter((id) => id !== u.id),
                          // Auto-remove from watchers if being added as assignee
                          watcherIds: checked
                            ? prev.watcherIds.filter((id) => id !== u.id)
                            : prev.watcherIds,
                        }))
                      }}
                      className="rounded border-input text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>{u.name} ({u.title})</span>
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">NGƯỜI THỰC HIỆN</label>
              <div className="text-[11px] py-1.5 px-2.5 border border-border rounded bg-muted/40 text-foreground font-medium inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentUser.color }} />
                {currentUser.name} (Tự giao)
              </div>
            </div>
          )}

          {/* NGƯỜI THEO DÕI (WATCHERS) — Chỉ dùng cho Công việc dự án */}
          {newTask.kind !== 'personal' && (
            <div>
              <label className="block text-[11px] text-muted-foreground font-semibold mb-1">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  NGƯỜI THEO DÕI (WATCHERS)
                </span>
              </label>
              <p className="text-[10px] text-muted-foreground mb-1.5">
                Người theo dõi nhận thông báo nhưng không phải người thực hiện.
              </p>
              <div className="space-y-1.5 max-h-[100px] overflow-y-auto border border-border bg-background rounded p-2">
                {availableWatchers.length > 0 ? (
                  availableWatchers.map((u) => (
                    <label key={u.id} className="flex items-center gap-2 cursor-pointer select-none text-muted-foreground hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={newTask.watcherIds.includes(u.id)}
                        onChange={(e) => {
                          const checked = e.target.checked
                          setNewTask((prev) => ({
                            ...prev,
                            watcherIds: checked
                              ? [...prev.watcherIds, u.id]
                              : prev.watcherIds.filter((id) => id !== u.id),
                          }))
                        }}
                        className="rounded border-input text-primary focus:ring-primary w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>{u.name} ({u.title})</span>
                    </label>
                  ))
                ) : (
                  <p className="text-[10px] text-muted-foreground italic">Tất cả thành viên đã được gán làm người thực hiện.</p>
                )}
              </div>
            </div>
          )}

          {/* MÔ TẢ */}
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">MÔ TẢ CÔNG VIỆC</label>
            <textarea
              placeholder="Nhập mô tả chi tiết công việc..."
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full h-14 p-2 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* TAGS */}
          <div>
            <label className="block text-[11px] text-muted-foreground font-semibold mb-1">THẺ TÁC VỤ (CÁCH NHAU BẰNG DẤU PHẨY)</label>
            <input
              type="text"
              placeholder="Ví dụ: Bản vẽ, Tháp A, MEP"
              value={newTask.tags}
              onChange={(e) => setNewTask({ ...newTask, tags: e.target.value })}
              className="w-full h-8 px-2.5 rounded border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-border">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button type="submit" size="sm">
            Tạo công việc
          </Button>
        </div>
      </form>
    </div>
  )
}
