'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { X, Users, ChevronDown, FolderKanban, Loader2 } from 'lucide-react'
import { USERS, ROLE_LABELS, ROLE_DESCRIPTIONS, type Role } from '../data'
import { Avatar, RoleBadge } from '../ui-bits'
import { Button } from '@/components/ui/button'
import { getUserProjects } from '@/lib/api'

// Static mapping of project counts for initial display (matches DB counts)
const PROJECT_COUNTS: Record<string, number> = {
  u1: 4,
  u2: 4,
  u3: 2,
  u4: 2,
  u5: 2,
  u6: 3,
  u7: 2,
  u8: 1,
  u9: 4,
}

export function RoleSwitcher({
  onClose,
  currentUser,
  onSwitch,
}: {
  onClose: () => void
  currentUser: typeof USERS[number]
  onSwitch: (u: typeof USERS[number]) => void
}) {
  const [expanded, setExpanded] = useState<Role | null>(null)
  const [expandedUserProjects, setExpandedUserProjects] = useState<string | null>(null)
  const [userProjects, setUserProjects] = useState<Record<string, { id: string; name: string }[]>>({})
  const [loadingUsers, setLoadingUsers] = useState<Record<string, boolean>>({})

  // Group users by role
  const byRole: Record<Role, typeof USERS> = {
    Super_Admin: [], Admin: [], Owner: [], PM: [], Engineer: [],
    Subcontractor: [], Accountant: [], Viewer: [],
  }
  USERS.forEach((u) => byRole[u.role].push(u))

  const handleToggleProjects = async (userId: string) => {
    if (expandedUserProjects === userId) {
      setExpandedUserProjects(null)
      return
    }

    setExpandedUserProjects(userId)

    // Load projects asynchronously if not already in state
    if (!userProjects[userId]) {
      setLoadingUsers((prev) => ({ ...prev, [userId]: true }))
      try {
         const data = await getUserProjects(userId)
         setUserProjects((prev) => ({ ...prev, [userId]: data }))
      } catch (error) {
         console.error('Failed to load user projects:', error)
      } finally {
         setLoadingUsers((prev) => ({ ...prev, [userId]: false }))
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-8">
      <div className="w-full max-w-2xl bg-background rounded-lg border border-border shadow-xl flex flex-col max-h-[80vh]">
        <div className="px-4 py-3 border-b border-border flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          <h2 className="text-smol font-semibold">Quản lý Người dùng</h2>
          <button onClick={onClose} className="ml-auto w-6 h-6 rounded hover:bg-accent flex items-center justify-center text-muted-foreground">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {Object.entries(byRole).map(([role, users]) => {
            if (users.length === 0) return null
            const r = role as Role
            const isOpen = expanded === r
            return (
              <div key={r} className="rounded-md border border-border overflow-hidden bg-card">
                <button
                  onClick={() => setExpanded(isOpen ? null : r)}
                  className="w-full px-3 py-2 flex items-center gap-2 hover:bg-accent/40 transition-colors"
                >
                  <RoleBadge role={r} label={ROLE_LABELS[r]} />
                  <span className="text-[11px] text-muted-foreground font-mono-num">{users.length} người</span>
                  <span className="text-[11px] text-muted-foreground ml-2 truncate hidden md:inline">
                    {ROLE_DESCRIPTIONS[r]}
                  </span>
                  <ChevronDown className={cn('w-3.5 h-3.5 ml-auto text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
                </button>
                {isOpen && (
                  <div className="border-t border-border divide-y divide-border">
                    {users.map((u) => (
                      <div
                        key={u.id}
                        className={cn(
                          'w-full px-3 py-2 hover:bg-accent/40 text-left transition-colors border-b last:border-b-0 border-border/40',
                          currentUser.id === u.id && 'bg-primary/5',
                        )}
                      >
                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => { onSwitch(u); onClose() }}>
                          <Avatar initials={u.initials} color={u.color} size={28} />
                          <div className="flex-1 min-w-0">
                            <div className="text-mini font-medium truncate text-foreground">
                              {u.name}
                              {currentUser.id === u.id && <span className="text-[10px] text-primary ml-1.5 font-medium bg-primary/10 px-1 rounded">Đang dùng</span>}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">{u.title} · {u.email}</div>
                          </div>

                          {/* Collapsible Trigger button for project list */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleToggleProjects(u.id)
                            }}
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-border bg-background hover:bg-accent text-[10px] font-medium text-muted-foreground transition-colors"
                            title="Xem danh sách dự án"
                          >
                            <FolderKanban className="w-3 h-3 text-muted-foreground/75" />
                            <span>{PROJECT_COUNTS[u.id] || 0} dự án</span>
                            {loadingUsers[u.id] ? (
                              <Loader2 className="w-3 h-3 animate-spin text-primary" />
                            ) : (
                              <ChevronDown className={cn("w-3 h-3 transition-transform", expandedUserProjects === u.id && "rotate-180")} />
                            )}
                          </button>
                        </div>

                        {/* Collapsible Project List */}
                        {expandedUserProjects === u.id && (
                          <div className="mt-2 ml-9 pl-3 border-l border-border/80 space-y-1.5 py-1">
                            <div className="text-[9px] uppercase font-bold text-muted-foreground/75 tracking-wider mb-1">
                              Danh sách dự án quản lý / tham gia:
                            </div>
                            {loadingUsers[u.id] ? (
                              <div className="flex items-center gap-1 text-[11px] text-muted-foreground py-0.5">
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                                <span>Đang tải danh sách...</span>
                              </div>
                            ) : userProjects[u.id] && userProjects[u.id].length > 0 ? (
                              userProjects[u.id].map((proj) => (
                                <div
                                  key={proj.id}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    onSwitch(u)
                                    onClose()
                                  }}
                                  className="flex items-center gap-2 py-0.5 text-mini text-muted-foreground hover:text-foreground cursor-pointer transition-colors group"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-success/80 group-hover:bg-success transition-colors" />
                                  <span className="truncate group-hover:text-primary transition-colors">{proj.name}</span>
                                </div>
                              ))
                            ) : (
                              <div className="text-[11px] text-muted-foreground py-0.5">
                                Không có dự án nào
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="px-4 py-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Tổng cộng: 9 người dùng trong tổ chức</span>
          <Button variant="outline" size="sm" className="btn-compact" onClick={onClose}>Đóng</Button>
        </div>
      </div>
    </div>
  )
}
