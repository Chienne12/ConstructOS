'use client'

import {
  Plus,
  KanbanSquare,
  FolderKanban,
  FilePlus,
  FolderPlus,
  Milestone,
  Calculator,
  Receipt,
  UserPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'

export function CreateDropdown() {
  const { toast } = useToast()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="btn-compact">
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tạo mới</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[270px] p-2 space-y-1">
        <div className="px-2 py-1 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
          Tạo nhanh · Mục mới
        </div>
        <DropdownMenuItem
          onClick={() => toast({ title: "Công việc mới", description: "Đang hiển thị biểu mẫu tạo Công việc mới..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 flex-shrink-0">
            <KanbanSquare className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Công việc mới</span>
        </DropdownMenuItem>
        
        <DropdownMenuItem
          onClick={() => toast({ title: "Dự án mới", description: "Đang hiển thị biểu mẫu tạo Dự án mới..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 flex-shrink-0">
            <FolderKanban className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Dự án mới</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => toast({ title: "Tải lên tài liệu", description: "Đang mở cửa sổ chọn tệp tải lên..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-550 flex-shrink-0">
            <FilePlus className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Tải lên tài liệu (PDF, DWG, DXF...)</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => toast({ title: "Thư mục tùy chỉnh", description: "Đang hiển thị biểu mẫu tạo Thư mục mới..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400 flex-shrink-0">
            <FolderPlus className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Thư mục tùy chỉnh</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className="px-2 py-1 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
          Tài chính
        </div>

        <DropdownMenuItem
          onClick={() => toast({ title: "Cột mốc thanh toán", description: "Đang hiển thị biểu mẫu tạo Cột mốc thanh toán..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-yellow-500/10 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-500 flex-shrink-0">
            <Milestone className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Cột mốc thanh toán</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => toast({ title: "Phiếu chi (Cost Entry)", description: "Đang hiển thị biểu mẫu tạo Phiếu chi..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 flex-shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Phiếu chi (Cost Entry)</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => toast({ title: "Hóa đơn (VAT)", description: "Đang hiển thị biểu mẫu tạo Hóa đơn VAT..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 flex-shrink-0">
            <Receipt className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Hóa đơn (VAT 0/5/8/10%)</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => toast({ title: "Mời thành viên", description: "Đang hiển thị biểu mẫu mời thành viên..." })}
          className="flex items-center gap-3 p-2 cursor-pointer focus:bg-accent/60 outline-none rounded-md"
        >
          <div className="rounded-md p-1 bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400 flex-shrink-0">
            <UserPlus className="w-4 h-4" />
          </div>
          <span className="text-smol font-semibold text-foreground">Mời thành viên</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
