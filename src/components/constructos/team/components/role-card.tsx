import { Card } from '@/components/ui/card'
import { Avatar, RoleBadge } from '../../ui-bits'
import { USERS, ROLE_LABELS, ROLE_DESCRIPTIONS, type Role } from '../../data'

export function RoleCard({ role, count }: { role: Role; count: number }) {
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
