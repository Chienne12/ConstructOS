'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  Check,
  X,
  Lock,
  Eye,
  Pencil,
  Trash2,
  CheckCircle2,
  Wallet,
  FileText,
  Settings,
  ChevronDown,
} from 'lucide-react'
import {
  USERS,
  PROJECTS,
  PERMISSION_MATRIX,
  ROLE_LABELS,
  ROLE_DESCRIPTIONS,
  type Role,
  type User,
  type PermissionAction,
} from './data'
import { Avatar, RoleBadge } from './ui-bits'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'

const ALL_ROLES: Role[] = ['Super_Admin', 'Admin', 'Owner', 'PM', 'Engineer', 'Subcontractor', 'Accountant', 'Viewer']

const ACTION_ICONS: Record<PermissionAction, React.ReactNode> = {
  view: <Eye className="w-3 h-3" />,
  create: <UserPlus className="w-3 h-3" />,
  edit: <Pencil className="w-3 h-3" />,
  delete: <Trash2 className="w-3 h-3" />,
  approve: <CheckCircle2 className="w-3 h-3" />,
  pay: <Wallet className="w-3 h-3" />,
  invite: <Mail className="w-3 h-3" />,
}

const ACTION_LABELS: Record<PermissionAction, string> = {
  view: 'Xem',
  create: 'Tạo',
  edit: 'Sửa',
  delete: 'Xóa',
  approve: 'Phê duyệt',
  pay: 'Thanh toán',
  invite: 'Mời',
}

export function TeamView() {
  const [tab, setTab] = useState('members')
  const [filterProject, setFilterProject] = useState(PROJECTS[0].id)

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="border-b border-border px-4 py-2.5 flex items-center gap-2 flex-wrap">
        <h1 className="text-base font-semibold">Quản lý Người dùng</h1>
        <span className="text-mini text-muted-foreground">· 8 vai trò RBAC · 3 cấp: Tổ chức → Dự án → WBS</span>
        <Button size="sm" className="btn-compact ml-auto">
          <UserPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Mời thành viên</span>
        </Button>
      </div>

      <div className="flex-1 overflow-hidden">
        <Tabs value={tab} onValueChange={setTab} className="h-full flex flex-col">
          <div className="px-4 pt-2 border-b border-border flex items-center gap-3">
            <TabsList className="bg-transparent h-9 p-0">
              <TabsTrigger value="members" className="text-mini">Thành viên ({USERS.length})</TabsTrigger>
              <TabsTrigger value="roles" className="text-mini">Vai trò & Phân quyền</TabsTrigger>
              <TabsTrigger value="matrix" className="text-mini">Ma trận quyền</TabsTrigger>
            </TabsList>
            {tab === 'members' && (
              <div className="ml-auto flex items-center gap-1.5 pb-1">
                <button
                  onClick={() => setFilterProject('all')}
                  className={cn(
                    'btn-compact inline-flex items-center gap-1 px-2 rounded border text-mini',
                    filterProject === 'all'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:bg-accent',
                  )}
                >
                  Tất cả dự án
                </button>
                {PROJECTS.slice(0, 2).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setFilterProject(p.id)}
                    className={cn(
                      'btn-compact inline-flex items-center gap-1 px-2 rounded border text-mini truncate max-w-[140px]',
                      filterProject === p.id
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:bg-accent',
                    )}
                  >
                    {p.name.split('—')[0].trim()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <TabsContent value="members" className="flex-1 mt-0 overflow-hidden flex flex-col">
            <div className="px-4 py-2 grid grid-cols-[1fr_180px_220px_140px_100px] gap-3 text-[10px] uppercase tracking-wider text-muted-foreground font-medium border-b border-border">
              <span>Thành viên</span>
              <span>Vai trò</span>
              <span>Email</span>
              <span>Dự án</span>
              <span className="text-right">Thao tác</span>
            </div>
            <ScrollArea className="flex-1">
              <div className="divide-y divide-border">
                {USERS.map((u) => <MemberRow key={u.id} user={u} />)}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="roles" className="flex-1 mt-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {ALL_ROLES.map((r) => <RoleCard key={r} role={r} count={USERS.filter((u) => u.role === r).length} />)}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="matrix" className="flex-1 mt-0 overflow-auto">
            <div className="p-4">
              <Card className="overflow-hidden">
                <div className="px-4 py-2 border-b border-border flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                  <h3 className="text-smol font-semibold">Ma trận quyền RBAC</h3>
                  <span className="text-[11px] text-muted-foreground">· Phạm vi × Hành động × 8 vai trò</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-mini">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="px-3 py-2 text-left text-[10px] uppercase tracking-wider text-muted-foreground font-medium sticky left-0 bg-card z-10 min-w-[200px]">Phạm vi · Hành động</th>
                        {ALL_ROLES.map((r) => (
                          <th key={r} className="px-2 py-2 text-center text-[10px] uppercase tracking-wider text-muted-foreground font-medium min-w-[90px]">
                            <div className="flex flex-col items-center gap-1">
                              <span>{ROLE_LABELS[r]}</span>
                              <span className="text-[9px] text-muted-foreground/60 normal-case">{USERS.filter((u) => u.role === r).length} người</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {PERMISSION_MATRIX.map((row, i) => (
                        <tr key={i} className="border-b border-border/40 hover:bg-accent/30">
                          <td className="px-3 py-1.5 sticky left-0 bg-card">
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">{ACTION_ICONS[row.action]}</span>
                              <span className="font-medium">{row.label}</span>
                              <Badge variant="outline" className="text-[10px] py-0">{row.scope}</Badge>
                            </div>
                          </td>
                          {ALL_ROLES.map((r) => {
                            const allowed = row.allowed.includes(r)
                            return (
                              <td key={r} className="px-2 py-1.5 text-center">
                                {allowed ? (
                                  <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-success/15 text-success">
                                    <Check className="w-3 h-3" />
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-muted text-muted-foreground/40">
                                    <X className="w-3 h-3" />
                                  </span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2 border-t border-border text-[11px] text-muted-foreground bg-muted/20">
                  Phân quyền 3 cấp: <span className="text-mono-num">Tổ chức → Dự án → Hạng mục WBS</span>. Cả 3 cấp phải cho phép thì hành động mới được thực hiện. Subcontractor bị giới hạn theo WBS được giao và KHÔNG xem được dữ liệu tài chính.
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function MemberRow({ user }: { user: User }) {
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

function RoleCard({ role, count }: { role: Role; count: number }) {
  const users = USERS.filter((u) => u.role === role)
  return (
    <Card className="p-3">
      <div className="flex items-center justify-between mb-2">
        <RoleBadge role={role} label={ROLE_LABELS[role]} />
        <span className="text-[11px] text-muted-foreground text-mono-num">{count} người</span>
      </div>
      <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">{ROLE_DESCRIPTIONS[role]}</p>
      <div className="space-y-1.5">
        {users.length === 0 ? (
          <div className="text-[11px] text-muted-foreground italic">Chưa có thành viên</div>
        ) : (
          users.map((u) => (
            <div key={u.id} className="flex items-center gap-2 text-mini">
              <Avatar initials={u.initials} color={u.color} size={20} />
              <span className="flex-1 truncate">{u.name}</span>
              <span className="text-[10px] text-muted-foreground truncate">{u.title}</span>
            </div>
          ))
        )}
      </div>
    </Card>
  )
}
