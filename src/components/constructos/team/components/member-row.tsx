import { Mail, Settings } from 'lucide-react'
import { Avatar, RoleBadge } from '../../ui-bits'
import { PROJECTS, ROLE_LABELS, type User } from '../../data'

export function MemberRow({ user }: { user: User }) {
  const assignedProjects = PROJECTS.filter(() => Math.random() > 0.5).slice(0, 2)
  return (
    <div className="px-4 py-2 grid grid-cols-[1fr_180px_220px_140px_100px] gap-3 items-center text-mini row-hover">
      <div className="flex items-center gap-2 min-w-0">
        <Avatar initials={user.initials} color={user.color} size={28} />
        <div className="min-w-0">
          <div className="font-medium truncate">{user.name}</div>
          <div className="text-[11px] text-muted-foreground truncate">{user.title}</div>
        </div>
      </div>
      <div>
        <RoleBadge role={user.role} label={ROLE_LABELS[user.role]} />
      </div>
      <div className="text-[11px] text-muted-foreground truncate font-mono">{user.email}</div>
      <div className="text-[11px] text-muted-foreground truncate">
        {assignedProjects.length} dự án · {user.role === 'Subcontractor' ? 'giới hạn WBS' : 'toàn quyền theo vai trò'}
      </div>
      <div className="flex items-center justify-end gap-1">
        <button className="w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground" title="Phân quyền chi tiết">
          <Settings className="w-3 h-3" />
        </button>
        <button className="w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground" title="Gửi email">
          <Mail className="w-3 h-3" />
        </button>
      </div>
    </div>
  )
}
