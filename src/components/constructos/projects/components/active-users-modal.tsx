import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar } from '../../ui-bits'
import { type User as DataUser } from '../../data'

interface ActiveUsersModalProps {
  nodeName: string
  users: DataUser[]
  onClose: () => void
}

export function ActiveUsersModal({
  nodeName,
  users,
  onClose,
}: ActiveUsersModalProps) {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-200">
      <div className="bg-card border border-border p-4 rounded-lg shadow-lg max-w-sm w-full mx-4 relative animate-in fade-in zoom-in-95 duration-150 text-left">
        <div className="flex items-center justify-between mb-3 border-b border-border pb-2">
          <div>
            <h3 className="text-sm font-semibold">Người tham gia</h3>
            <p className="text-[11px] text-muted-foreground truncate max-w-[280px]">
              {nodeName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-2.5 px-1 py-0.5">
              <Avatar initials={u.initials} color={u.color} size={28} />
              <div>
                <div className="text-mini font-medium">{u.name}</div>
                <div className="text-[10px] text-muted-foreground">{u.title}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-2 border-t border-border flex justify-end">
          <Button size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  )
}
