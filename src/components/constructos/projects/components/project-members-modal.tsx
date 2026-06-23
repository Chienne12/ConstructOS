import React from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from '../../ui-bits'
import { type User as DataUser, ROLE_LABELS } from '../../data'

interface ProjectMembersModalProps {
  projectName: string
  projectMembersCount: number
  filteredMembers: DataUser[]
  memberSearchQuery: string
  setMemberSearchQuery: (q: string) => void
  onClose: () => void
}

export function ProjectMembersModal({
  projectName,
  projectMembersCount,
  filteredMembers,
  memberSearchQuery,
  setMemberSearchQuery,
  onClose,
}: ProjectMembersModalProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
      <div className="bg-card border border-border p-4 rounded-lg shadow-lg max-w-sm w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[80vh] text-left">
        <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
          <div>
            <h3 className="text-sm font-semibold">Thành viên dự án</h3>
            <p className="text-[11px] text-muted-foreground truncate max-w-[280px]">
              {projectName} · {projectMembersCount} thành viên
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="mb-3">
          <input
            type="text"
            placeholder="Tìm kiếm thành viên, vai trò..."
            value={memberSearchQuery}
            onChange={(e) => setMemberSearchQuery(e.target.value)}
            className="w-full h-8 px-2.5 text-mini rounded border border-input bg-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        {/* User List */}
        <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
          {filteredMembers.length > 0 ? (
            filteredMembers.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-1 py-1 border-b border-border/10 last:border-b-0">
                <div className="flex items-center gap-2.5">
                  <Avatar initials={u.initials} color={u.color} size={28} />
                  <div>
                    <div className="text-mini font-medium">{u.name}</div>
                    <div className="text-[10px] text-muted-foreground">{u.title}</div>
                  </div>
                </div>
                {/* Role Label badge */}
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 whitespace-nowrap">
                  {ROLE_LABELS[u.role] || u.role}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center text-mini text-muted-foreground py-6">
              Không tìm thấy thành viên phù hợp
            </div>
          )}
        </div>

        <div className="mt-4 pt-2 border-t border-border flex justify-end">
          <Button
            size="sm"
            onClick={onClose}
          >
            Đóng
          </Button>
        </div>
      </div>
    </div>
  )
}
