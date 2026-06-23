import { useState } from 'react'
import { cn } from '@/lib/utils'
import { X, Plus, Tag as TagIcon, FileText, Trash2, Paperclip } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { userById, fmtDate, fmtDateTime, daysUntil, type Task, type User as AppUser, DOC_FILES } from '../../data'
import { Avatar, AvatarGroup, PriorityPill, TaskStatusBadge } from '../../ui-bits'
import { useToast } from '@/hooks/use-toast'

export function TaskDetailPanel({
  task,
  currentUser,
  onClose,
  onAddComment,
  onUpdateTask,
}: {
  task: Task
  currentUser: AppUser
  onClose: () => void
  onAddComment: (comment: string) => void
  onUpdateTask: (task: Task) => void
}) {
  const [commentText, setCommentText] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)
  const [showDocSelector, setShowDocSelector] = useState(false)
  const { toast } = useToast()

  const assignees = task.assigneeIds.map((id) => userById(id)!).filter(Boolean)
  const watchers = task.watcherIds.map((id) => userById(id)!).filter(Boolean)
  const creator = userById(task.createdBy)
  const d = daysUntil(task.dueDate)
  const isOverdue = task.status !== 'done' && d < 0

  const isPMOrCreator =
    currentUser.role === 'PM' ||
    currentUser.role === 'Admin' ||
    currentUser.role === 'Super_Admin' ||
    currentUser.role === 'Owner' ||
    task.createdBy === currentUser.id

  // Sensible fallback for comments if task commentsList is empty
  const commentsList = task.commentsList && task.commentsList.length > 0
    ? task.commentsList
    : (task.comments > 0 ? [
        {
          id: 'cmt_default_1',
          body: 'Cường, nhớ đối chiếu bản vẽ KT và MEP trước khi đổ bê tông sàn T14 nhé.',
          actorName: 'Trần Thị Bình',
          actorInitials: 'BT',
          actorColor: '#0d9488',
          at: '2026-06-21T09:15:00',
        }
      ] : [])

  // Sensible fallback for activities if task activities is empty
  const activities = task.activities && task.activities.length > 0
    ? task.activities
    : [
        {
          id: 'act_default_1',
          action: 'Trần Thị Bình chuyển trạng thái sang "Đang làm"',
          actorName: 'Trần Thị Bình',
          at: '2026-06-21T09:30:00',
        },
        {
          id: 'act_default_2',
          action: 'Trần Thị Bình gán cho Lê Hoàng Cường',
          actorName: 'Trần Thị Bình',
          at: '2026-06-21T09:25:00',
        },
        {
          id: 'act_default_3',
          action: 'Trần Thị Bình tạo công việc',
          actorName: 'Trần Thị Bình',
          at: '2026-06-21T09:15:00',
        }
      ]

  // Find linked documents from global DOC_FILES database
  const linkedDocs = DOC_FILES.filter((file) => (task.documentIds || []).includes(file.id))
  // Documents in system that are NOT linked yet
  const availableDocs = DOC_FILES.filter((file) => !(task.documentIds || []).includes(file.id))

  function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!commentText.trim()) return
    onAddComment(commentText)
    setCommentText('')
  }

  function handleAcceptTask() {
    const updated = {
      ...task,
      status: 'in_progress' as const,
      progress: 10,
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã nhận việc (Chuyển trạng thái sang "Đang làm")`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    toast({
      title: 'Đã nhận công việc',
      description: 'Trạng thái công việc chuyển sang "Đang làm"',
    })
  }

  function handleSendForReview() {
    const progressVal = task.progress && task.progress >= 90 ? task.progress : 90
    const updated = {
      ...task,
      status: 'review' as const,
      progress: progressVal,
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã gửi yêu cầu PM phê duyệt (Tiến độ ${progressVal}%)`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    toast({
      title: 'Đã gửi yêu cầu phê duyệt',
      description: 'Trạng thái chuyển sang "Đang duyệt". PM sẽ nhận được thông báo.',
    })
  }

  function handleApprove() {
    const updated = {
      ...task,
      status: 'done' as const,
      progress: 100,
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã phê duyệt hoàn thành công việc`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    toast({
      title: 'Đã phê duyệt công việc',
      description: 'Công việc hoàn thành 100%. Đã ghi nhận lịch sử.',
    })
  }

  function handleRejectSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!rejectReason.trim()) return

    const newComment = {
      id: 'cmt_' + Date.now(),
      body: `[TRẢ LẠI VIỆC] Lý do từ chối: ${rejectReason}`,
      actorName: currentUser.name,
      actorInitials: currentUser.initials,
      actorColor: currentUser.color,
      at: new Date().toISOString(),
    }

    const updated = {
      ...task,
      status: 'in_progress' as const,
      progress: 50,
      comments: task.comments + 1,
      commentsList: [...(task.commentsList || commentsList), newComment],
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} từ chối duyệt công việc. Lý do: ${rejectReason}`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)

    const assigneeNames = assignees.map(a => a.name).join(', ')
    toast({
      title: '📧 Đã gửi email thông báo',
      description: `Đã gửi email thông báo trả lại công việc cho ${assigneeNames} với lý do: "${rejectReason}"`,
    })

    setShowRejectForm(false)
    setRejectReason('')
  }

  function handleAddTag(tagText: string) {
    const trimmed = tagText.trim()
    if (!trimmed) {
      setShowTagInput(false)
      return
    }
    if (task.tags.includes(trimmed)) {
      toast({
        title: 'Thẻ đã tồn tại',
        description: `Thẻ "${trimmed}" đã có trong công việc này.`,
      })
      return
    }
    const updated = {
      ...task,
      tags: [...task.tags, trimmed],
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã thêm thẻ "${trimmed}"`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    setShowTagInput(false)
    setTagInput('')
    toast({
      title: 'Đã thêm thẻ',
      description: `Đã gán thẻ "${trimmed}" cho công việc này.`,
    })
  }

  function handleRemoveTag(tagText: string) {
    const updated = {
      ...task,
      tags: task.tags.filter((t) => t !== tagText),
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã gỡ thẻ "${tagText}"`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    toast({
      title: 'Đã gỡ thẻ',
      description: `Đã gỡ thẻ "${tagText}" khỏi công việc này.`,
    })
  }

  function handleAttachDoc(docId: string) {
    const file = DOC_FILES.find((f) => f.id === docId)
    if (!file) return

    const updated = {
      ...task,
      attachments: (task.attachments || 0) + 1,
      documentIds: [...(task.documentIds || []), docId],
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã đính kèm tài liệu "${file.name}.${file.ext}"`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    setShowDocSelector(false)
    toast({
      title: 'Đã đính kèm tài liệu',
      description: `Đã liên kết tài liệu "${file.name}.${file.ext}" vào công việc.`,
    })
  }

  function handleDetachDoc(docId: string) {
    const file = DOC_FILES.find((f) => f.id === docId)
    if (!file) return

    const updated = {
      ...task,
      attachments: Math.max(0, (task.attachments || 1) - 1),
      documentIds: (task.documentIds || []).filter((id) => id !== docId),
      activities: [
        {
          id: 'act_' + Date.now(),
          action: `${currentUser.name} đã gỡ đính kèm tài liệu "${file.name}.${file.ext}"`,
          actorName: currentUser.name,
          at: new Date().toISOString(),
        },
        ...(task.activities || activities),
      ],
    }
    onUpdateTask(updated)
    toast({
      title: 'Đã gỡ tài liệu',
      description: `Đã hủy liên kết tài liệu "${file.name}.${file.ext}".`,
    })
  }

  return (
    <aside className="w-[360px] flex-shrink-0 border-l border-border bg-background flex flex-col h-full">
      <div className="px-4 py-2.5 border-b border-border flex items-center gap-2">
        <span className="text-mini font-medium text-muted-foreground">{task.id.toUpperCase()}</span>
        <TaskStatusBadge status={task.status} />
        <button onClick={onClose} className="ml-auto w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4 space-y-4">
          <h2 className="text-smol font-semibold leading-tight">{task.title}</h2>
          <p className="text-mini text-muted-foreground leading-relaxed">{task.description}</p>

          {/* QUY TRÌNH THỰC HIỆN ACTION BLOCK */}
          <div className="bg-muted/30 border border-border rounded-lg p-3 space-y-2.5">
            <h3 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Quy trình thực hiện</h3>
            
            {task.status === 'todo' && (
              <div className="space-y-2">
                <p className="text-mini text-muted-foreground">Công việc chưa bắt đầu. Người nhận việc cần nhấn nút bên dưới để nhận.</p>
                <button
                  onClick={handleAcceptTask}
                  className="w-full h-8 rounded bg-primary text-primary-foreground font-semibold text-mini hover:bg-primary/95 transition-all flex items-center justify-center gap-1.5"
                >
                  Nhận việc & Bắt đầu
                </button>
              </div>
            )}

            {task.status === 'in_progress' && (
              <div className="space-y-3">
                {/* Tiến độ slider */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-mini">
                    <span className="font-semibold text-[11px] text-muted-foreground">Cập nhật tiến độ</span>
                    <span className="font-bold text-primary">{task.progress || 0}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={task.progress || 0}
                    onChange={(e) => {
                      const val = parseInt(e.target.value)
                      onUpdateTask({ ...task, progress: val })
                    }}
                    className="w-full accent-primary h-1.5 rounded-lg appearance-none cursor-pointer bg-muted"
                  />
                </div>

                <div className="pt-1.5 border-t border-border/40">
                  <p className="text-[11px] text-muted-foreground mb-2">Hoàn thành công việc? Gửi yêu cầu để PM phê duyệt.</p>
                  <button
                    onClick={handleSendForReview}
                    className="w-full h-8 rounded bg-primary text-primary-foreground font-semibold text-mini hover:bg-primary/95 transition-all flex items-center justify-center gap-1.5"
                  >
                    Gửi duyệt công việc
                  </button>
                </div>
              </div>
            )}

            {task.status === 'review' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground font-medium">Trạng thái:</span>
                  <span className="text-mini font-semibold text-warning">Đang chờ PM phê duyệt</span>
                </div>

                {isPMOrCreator ? (
                  <div className="space-y-2">
                    {!showRejectForm ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={handleApprove}
                          className="h-8 rounded bg-success text-success-foreground font-semibold text-mini hover:bg-success/95 transition-all"
                        >
                          Phê duyệt
                        </button>
                        <button
                          onClick={() => setShowRejectForm(true)}
                          className="h-8 rounded bg-danger text-danger-foreground font-semibold text-mini hover:bg-danger/95 transition-all"
                        >
                          Trả lại việc
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleRejectSubmit} className="space-y-2 pt-1.5 border-t border-border/40">
                        <label className="block text-[11px] font-semibold text-muted-foreground">LÝ DO TRẢ LẠI VIỆC *</label>
                        <textarea
                          required
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Bản vẽ còn thiếu cao độ MEP tầng 14..."
                          className="w-full h-14 p-2 rounded border border-input bg-background placeholder:text-muted-foreground text-mini focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="submit"
                            className="h-7 rounded bg-danger text-danger-foreground font-semibold text-[11px] hover:bg-danger/95"
                          >
                            Xác nhận trả lại
                          </button>
                          <button
                            type="button"
                            onClick={() => { setShowRejectForm(false); setRejectReason('') }}
                            className="h-7 rounded border border-input bg-background text-[11px] font-semibold hover:bg-accent"
                          >
                            Hủy bỏ
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-muted-foreground italic bg-muted/40 p-2 rounded border border-border/40 text-center">
                    Bạn không phải PM hoặc người tạo công việc này nên không thể phê duyệt.
                  </div>
                )}
              </div>
            )}

            {task.status === 'done' && (
              <div className="flex items-center gap-1.5 text-success font-medium text-mini justify-center py-1">
                <span>✓ Công việc đã hoàn thành 100%</span>
              </div>
            )}
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-mini">
            <Meta label="Người thực hiện">
              <AvatarGroup users={assignees} max={3} size={20} />
            </Meta>
            <Meta label="Người theo dõi">
              {watchers.length > 0 ? (
                <AvatarGroup users={watchers} max={3} size={20} />
              ) : (
                <span className="text-muted-foreground italic text-[11px]">Không có</span>
              )}
            </Meta>
            <Meta label="Ưu tiên">
              <PriorityPill priority={task.priority} />
            </Meta>
            <Meta label="Trạng thái">
              <TaskStatusBadge status={task.status} />
            </Meta>
            <Meta label="Ngày bắt đầu">
              <span className="text-mono-num">{fmtDate(task.startDate)}</span>
            </Meta>
            <Meta label="Hạn chót">
              <span className={cn('text-mono-num', isOverdue && 'text-danger font-medium')}>
                {fmtDate(task.dueDate)} {d < 0 ? `(quá hạn ${Math.abs(d)} ngày)` : d === 0 ? '(hôm nay)' : `(còn ${d} ngày)`}
              </span>
            </Meta>
            <Meta label="Dự án">
              <span className="truncate">{task.projectName}</span>
            </Meta>
            <Meta label="Hạng mục WBS">
              <span className="text-mono-num">{task.wbsId || '—'}</span>
            </Meta>
            <Meta label="Người tạo">
              <span>{creator?.name}</span>
            </Meta>
            <Meta label="Loại tác vụ">
              <span className={cn(
                'text-[10px] px-1.5 py-0.5 rounded font-medium',
                task.kind === 'personal' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
              )}>
                {task.kind === 'personal' ? 'Cá nhân' : 'Dự án'}
              </span>
            </Meta>
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Thẻ</div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {task.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-[11px] hover:bg-danger/10 hover:text-danger hover:border-danger/30 cursor-pointer transition-colors group"
                  onClick={() => handleRemoveTag(tag)}
                  title="Click để xóa thẻ"
                >
                  <TagIcon className="w-2.5 h-2.5 mr-0.5" />
                  {tag}
                  <span className="ml-1 opacity-0 group-hover:opacity-100 font-bold transition-opacity text-[9px] text-danger">×</span>
                </Badge>
              ))}
              {showTagInput ? (
                <div className="relative inline-block">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Nhập tên thẻ hoặc file..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddTag(tagInput)
                      } else if (e.key === 'Escape') {
                        setShowTagInput(false)
                        setTagInput('')
                      }
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        setShowTagInput(false)
                        setTagInput('')
                      }, 200)
                    }}
                    className="h-6 px-2 text-mini rounded border border-primary focus:outline-none focus:ring-1 focus:ring-primary w-40 bg-background"
                  />
                  {tagInput.trim().length > 0 && (
                    <div className="absolute left-0 top-7 z-50 w-[240px] rounded-md border border-border bg-popover shadow-md py-1 max-h-[180px] overflow-y-auto">
                      <div className="text-[9px] text-muted-foreground px-2 py-1 border-b border-border font-bold uppercase tracking-wider">
                        Gợi ý file đính kèm
                      </div>
                      {availableDocs.filter(f => f.name.toLowerCase().includes(tagInput.toLowerCase())).length > 0 ? (
                        availableDocs
                          .filter(f => f.name.toLowerCase().includes(tagInput.toLowerCase()))
                          .slice(0, 5)
                          .map((file) => (
                            <button
                              key={file.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault()
                                handleAttachDoc(file.id)
                                setShowTagInput(false)
                                setTagInput('')
                              }}
                              className="w-full text-left px-2 py-1 text-[11px] hover:bg-accent flex flex-col gap-0.5 border-b border-border/40 last:border-b-0"
                            >
                              <span className="font-semibold text-foreground truncate">{file.name}.{file.ext}</span>
                              <span className="text-[9px] text-muted-foreground text-mono-num">
                                {file.sizeMB} MB · v{file.version} · bởi {file.uploadedBy}
                              </span>
                            </button>
                          ))
                      ) : (
                        <p className="text-[10px] text-muted-foreground italic px-2 py-1 text-center">
                          Không tìm thấy file phù hợp. Nhấn Enter để thêm làm thẻ.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setShowTagInput(true)}
                  className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5"
                >
                  <Plus className="w-2.5 h-2.5" /> Thêm thẻ
                </button>
              )}
            </div>
          </div>

          {/* Linked Documents */}
          <div className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Tài liệu liên kết</div>
              
              {/* Add document selector trigger */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowDocSelector((s) => !s)}
                  className="text-[11px] text-primary hover:text-primary/80 inline-flex items-center gap-0.5 font-semibold"
                >
                  <Plus className="w-2.5 h-2.5" /> Đính kèm tài liệu
                </button>
                {showDocSelector && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDocSelector(false)} />
                    <div className="absolute right-0 z-50 mt-1 w-[280px] rounded-md border border-border bg-popover shadow-md py-1 max-h-[220px] overflow-y-auto">
                      <div className="text-[10px] text-muted-foreground px-2.5 py-1.5 border-b border-border font-bold uppercase tracking-wider">
                        Chọn tài liệu từ hệ thống
                      </div>
                      {availableDocs.length > 0 ? (
                        availableDocs.map((file) => (
                          <button
                            key={file.id}
                            type="button"
                            onClick={() => handleAttachDoc(file.id)}
                            className="w-full text-left px-2.5 py-1.5 text-mini hover:bg-accent flex flex-col gap-0.5 border-b border-border/40 last:border-b-0"
                          >
                            <span className="font-semibold text-foreground truncate">{file.name}</span>
                            <span className="text-[10px] text-muted-foreground text-mono-num">
                              {file.ext.toUpperCase()} · {file.sizeMB} MB · v{file.version}
                            </span>
                          </button>
                        ))
                      ) : (
                        <p className="text-[11px] text-muted-foreground italic px-2.5 py-3 text-center">
                          Tất cả tài liệu đã được đính kèm.
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Documents List */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {linkedDocs.map((file) => (
                <div key={file.id} className="rounded-md border border-border p-2 bg-muted/20 flex items-center justify-between gap-3 hover:bg-muted/40 transition-colors">
                  <div className="flex items-start gap-2 min-w-0">
                    <FileText className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                    <div className="min-w-0">
                      <div className="text-mini font-semibold text-foreground truncate" title={file.name}>
                        {file.name}.{file.ext}
                      </div>
                      <div className="text-[10px] text-muted-foreground text-mono-num">
                        {file.sizeMB} MB · v{file.version} · bởi {file.uploadedBy}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDetachDoc(file.id)}
                    className="text-muted-foreground hover:text-danger p-1 rounded hover:bg-danger/10 transition-colors flex-shrink-0"
                    title="Gỡ liên kết"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {linkedDocs.length === 0 && (
                <p className="text-[10px] text-muted-foreground italic text-center py-2">
                  Chưa có tài liệu đính kèm. Kỹ sư có thể đính kèm tài liệu nghiệm thu/bản vẽ tại đây trước khi gửi PM duyệt.
                </p>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <div className="space-y-2 border-t border-border pt-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Bình luận · {task.comments}</div>
            
            {/* List */}
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {commentsList.map((cmt) => (
                <div key={cmt.id} className="rounded-md border border-border p-2.5 bg-muted/30">
                  <div className="flex items-start gap-2">
                    <Avatar initials={cmt.actorInitials} color={cmt.actorColor} size={22} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-mini font-medium">{cmt.actorName}</span>
                        <span className="text-[10px] text-muted-foreground text-mono-num">{fmtDateTime(cmt.at)}</span>
                      </div>
                      <p className="text-mini mt-1 leading-normal break-words">{cmt.body}</p>
                    </div>
                  </div>
                </div>
              ))}
              {commentsList.length === 0 && (
                <p className="text-[10px] text-muted-foreground italic text-center py-2">Chưa có bình luận nào</p>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleCommentSubmit} className="flex items-start gap-2 pt-1">
              <Avatar initials={currentUser.initials} color={currentUser.color} size={22} />
              <input
                type="text"
                placeholder="Thêm bình luận (nhấn Enter)…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1 h-7 px-2 text-mini rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </form>
          </div>

          {/* Activity log */}
          <div className="space-y-1.5 border-t border-border pt-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">Nhật ký hoạt động</div>
            <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
              {activities.map((log) => (
                <div key={log.id} className="flex items-start gap-2 text-[11px] text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 mt-1.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div>{log.action}</div>
                    <div className="text-mono-num text-[10px] text-muted-foreground/60">{fmtDateTime(log.at)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  )
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground mb-0.5">{label}</div>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  )
}
