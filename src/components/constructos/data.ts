// ConstructOS — Data layer: types, mock data, formatting utilities
// Vietnamese-first, VND currency, DD/MM/YYYY dates, UTC+7 timezone

// ============================================================================
// TYPES
// ============================================================================

export type Role =
  | 'Super_Admin'
  | 'Admin'
  | 'Owner'
  | 'PM'
  | 'Engineer'
  | 'Subcontractor'
  | 'Accountant'
  | 'Viewer'

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done'
export type Priority = 'critical' | 'high' | 'normal' | 'low' // Quan trọng & Khẩn cấp / Quan trọng / Bình thường / Thấp
export type TaskKind = 'assigned' | 'personal' // Được giao vs Cá nhân
export type ProjectStatus = 'on_track' | 'at_risk' | 'delayed' | 'completed'

export type PaymentStatus =
  | 'not_due'      // chưa đến hạn
  | 'eligible'     // đủ điều kiện
  | 'requested'    // đã yêu cầu
  | 'approved'     // đã duyệt
  | 'paid'         // đã thanh toán

export type CostCategory =
  | 'materials'    // vật tư
  | 'labor'        // nhân công
  | 'equipment'    // máy thi công
  | 'subcontract'  // thầu phụ
  | 'overhead'     // chi phí chung

export type ReceivableStatus = 'not_due' | 'overdue_1_30' | 'overdue_31_60' | 'overdue_61_90' | 'overdue_90_plus'
export type PayableStatus = ReceivableStatus

export interface User {
  id: string
  name: string
  email: string
  initials: string
  color: string // avatar bg color
  role: Role
  title: string
}

export interface Project {
  id: string
  name: string
  location: string
  description: string
  startDate: string // ISO
  endDate: string   // ISO
  progress: number  // 0-100
  status: ProjectStatus
  contractValue: number // VND
  owner: string
  pm: string
  avatarColor: string
}

export interface WBNode {
  id: string
  name: string
  type: 'phase' | 'item' | 'task'
  progress: number
  startDate: string
  endDate: string
  assigneeId?: string
  assigneeIds?: string[]
  dependencies?: string[] // ids + type e.g. 'FS', 'SS', 'FF'
  isCritical?: boolean
  children?: WBNode[]
}

export interface TaskActivity {
  id: string
  action: string
  actorName: string
  at: string
}

export interface TaskComment {
  id: string
  body: string
  actorName: string
  actorInitials: string
  actorColor: string
  at: string
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  kind: TaskKind        // 'assigned' = được giao bởi PM/người khác | 'personal' = cá nhân tự tạo
  projectId: string
  projectName: string
  wbsId?: string
  assigneeIds: string[]
  watcherIds: string[]
  startDate: string
  dueDate: string
  tags: string[]
  attachments: number
  comments: number
  createdBy: string
  activities?: TaskActivity[]
  commentsList?: TaskComment[]
  progress?: number
  documentIds?: string[]
}

export interface DocFile {
  id: string
  name: string
  ext: 'pdf' | 'dwg' | 'dxf' | 'docx' | 'xlsx' | 'jpg' | 'png' | 'mp4'
  sizeMB: number
  version: number
  status: 'draft' | 'reviewing' | 'published' | 'replaced'
  folderId: string
  uploadedBy: string
  uploadedAt: string
  tags: string[]
  wbsId?: string
}

export interface DocFolder {
  id: string
  name: string
  icon: string
  parentId?: string
  custom?: boolean
}

export interface PaymentMilestone {
  id: string
  name: string
  projectId: string
  wbsName: string
  conditionPct: number // % hoàn thành tối thiểu
  currentPct: number
  amount: number // VND
  expectedDate: string
  status: PaymentStatus
  acceptanceDossier?: boolean
  history: { action: string; actor: string; at: string }[]
}

export interface BudgetRow {
  wbsName: string
  wbsId: string
  category: CostCategory
  budget: number
  actual: number
}

export interface Invoice {
  id: string
  number: string
  projectId: string
  projectName: string
  partnerName: string
  partnerType: 'owner' | 'subcontractor' | 'supplier'
  issueDate: string
  dueDate: string
  subtotal: number
  vatRate: number // 0, 5, 8, 10
  vatAmount: number
  total: number
  paidAmount: number
  status: ReceivableStatus | PayableStatus
  kind: 'receivable' | 'payable'
}

export interface Notification {
  id: string
  kind: 'overdue' | 'due_soon' | 'assigned' | 'mention' | 'payment' | 'cost_alert' | 'acceptance'
  title: string
  body: string
  at: string
  read: boolean
  severity: 'info' | 'warning' | 'danger'
}

// ============================================================================
// FORMATTING UTILITIES
// ============================================================================

/** Format VND amount with thousand separators, no decimals. Example: 1.250.000.000 ₫ */
export function vnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount) + ' ₫'
}

/** Compact VND for KPI cards: 1,25 tỷ / 950 tr / 350 k */
export function vndCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    const v = amount / 1_000_000_000
    return `${v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2).replace('.', ',')} tỷ`
  }
  if (amount >= 1_000_000) {
    const v = amount / 1_000_000
    return `${v.toFixed(v >= 100 ? 0 : 0)} tr`
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)} k`
  }
  return `${amount} ₫`
}

/** DD/MM/YYYY format */
export function fmtDate(iso: string): string {
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

/** DD/MM/YYYY HH:MM (UTC+7) */
export function fmtDateTime(iso: string): string {
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`
}

/** Relative time: 2 giờ trước, Hôm qua, 3 ngày trước */
export function fmtRelative(iso: string): string {
  const now = new Date()
  const then = new Date(iso)
  const diffMs = now.getTime() - then.getTime()
  const min = Math.floor(diffMs / 60_000)
  const hr = Math.floor(min / 60)
  const day = Math.floor(hr / 24)
  if (min < 1) return 'Vừa xong'
  if (min < 60) return `${min} phút trước`
  if (hr < 24) return `${hr} giờ trước`
  if (day === 1) return 'Hôm qua'
  if (day < 7) return `${day} ngày trước`
  return fmtDate(iso)
}

/** Days until due (negative = overdue) */
export function daysUntil(iso: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const due = new Date(iso)
  due.setHours(0, 0, 0, 0)
  return Math.round((due.getTime() - now.getTime()) / 86_400_000)
}

// ============================================================================
// LABELS — Vietnamese
// ============================================================================

export const ROLE_LABELS: Record<Role, string> = {
  Super_Admin: 'Super Admin',
  Admin: 'Admin',
  Owner: 'Chủ đầu tư',
  PM: 'Giám đốc dự án',
  Engineer: 'Kỹ sư',
  Subcontractor: 'Nhà thầu phụ',
  Accountant: 'Kế toán',
  Viewer: 'Khách mời',
}

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  Super_Admin: 'Quản trị hệ thống',
  Admin: 'Quản trị viên',
  Owner: 'Chủ đầu tư',
  PM: 'Quản lý dự án',
  Engineer: 'Kỹ sư thi công',
  Subcontractor: 'Nhà thầu phụ',
  Accountant: 'Kế toán thanh toán',
  Viewer: 'Khách mời',
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  critical: 'Quan trọng & Khẩn cấp',
  high: 'Quan trọng',
  normal: 'Bình thường',
  low: 'Thấp',
}

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To-do',
  in_progress: 'Đang làm',
  review: 'Đang duyệt',
  done: 'Hoàn thành',
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  on_track: 'Đúng tiến độ',
  at_risk: 'Có rủi ro',
  delayed: 'Trễ tiến độ',
  completed: 'Đã hoàn thành',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  not_due: 'Chưa đến hạn',
  eligible: 'Đủ điều kiện',
  requested: 'Đã yêu cầu',
  approved: 'Đã duyệt',
  paid: 'Đã thanh toán',
}

export const COST_CATEGORY_LABELS: Record<CostCategory, string> = {
  materials: 'Vật tư',
  labor: 'Nhân công',
  equipment: 'Máy thi công',
  subcontract: 'Thầu phụ',
  overhead: 'Chi phí chung',
}

export const AGING_LABELS: Record<ReceivableStatus, string> = {
  not_due: 'Chưa đến hạn',
  overdue_1_30: 'Quá hạn 1–30 ngày',
  overdue_31_60: 'Quá hạn 31–60 ngày',
  overdue_61_90: 'Quá hạn 61–90 ngày',
  overdue_90_plus: 'Quá hạn trên 90 ngày',
}

// ============================================================================
// MOCK DATA
// ============================================================================

export const USERS: User[] = [
  { id: 'u1', name: 'Nguyễn Văn An', email: 'an.nv@dhh.vn', initials: 'AN', color: '#7c3aed', role: 'Owner', title: 'Chủ đầu tư' },
  { id: 'u2', name: 'Trần Thị Bình', email: 'binh.tt@dhh.vn', initials: 'BT', color: '#0d9488', role: 'PM', title: 'Giám đốc dự án' },
  { id: 'u3', name: 'Lê Hoàng Cường', email: 'cuong.lh@dhh.vn', initials: 'LC', color: '#c2410c', role: 'Engineer', title: 'Kỹ sư thi công' },
  { id: 'u4', name: 'Phạm Minh Dũng', email: 'dung.pm@dhh.vn', initials: 'ĐD', color: '#0369a1', role: 'Engineer', title: 'Kỹ sư kết cấu' },
  { id: 'u5', name: 'Hoàng Thị Em', email: 'em.ht@dhh.vn', initials: 'HE', color: '#be185d', role: 'Subcontractor', title: 'Nhà thầu phụ — MEP' },
  { id: 'u6', name: 'Vũ Quang Phú', email: 'phu.vq@dhh.vn', initials: 'VP', color: '#15803d', role: 'Accountant', title: 'Kế toán trưởng' },
  { id: 'u7', name: 'Đặng Thị Giang', email: 'giang.dt@dhh.vn', initials: 'ĐG', color: '#a16207', role: 'Engineer', title: 'Kỹ sư MEP' },
  { id: 'u8', name: 'Bùi Hoàng Hải', email: 'hai.bh@dhh.vn', initials: 'BH', color: '#4b5563', role: 'Viewer', title: 'Khách mời — Cảnh sát pccc' },
  { id: 'u9', name: 'Ngô Thị Kim', email: 'kim.nt@dhh.vn', initials: 'NK', color: '#9333ea', role: 'Admin', title: 'Quản trị viên Hệ thống' },
]

export const PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Khu đô thị Diamond Park — Phase 1',
    location: 'Quận 9, TP. HCM',
    description: ' phase 1 — 4 tòa tháp căn hộ 25 tầng + tiện ích',
    startDate: '2025-08-01',
    endDate: '2027-06-30',
    progress: 42,
    status: 'on_track',
    contractValue: 485_000_000_000,
    owner: 'Diamond Holding House (DHH)',
    pm: 'Trần Thị Bình',
    avatarColor: '#0d9488',
  },
  {
    id: 'p2',
    name: 'Trung tâm Thương mại Garden Mall',
    location: 'Bình Dương',
    description: 'TTTM 5 tầng + 2 hầm, diện tích 42.000 m²',
    startDate: '2025-03-15',
    endDate: '2026-12-31',
    progress: 68,
    status: 'at_risk',
    contractValue: 720_000_000_000,
    owner: 'Diamond Holding House (DHH)',
    pm: 'Trần Thị Bình',
    avatarColor: '#c2410c',
  },
  {
    id: 'p3',
    name: 'Căn hộ dịch vụ Riverside Tower',
    location: 'Quận 7, TP. HCM',
    description: 'Tòa 18 tầng, 220 căn dịch vụ cao cấp',
    startDate: '2024-11-01',
    endDate: '2026-04-30',
    progress: 85,
    status: 'delayed',
    contractValue: 312_000_000_000,
    owner: 'Diamond Holding House (DHH)',
    pm: 'Trần Thị Bình',
    avatarColor: '#be185d',
  },
  {
    id: 'p4',
    name: 'Khu phức hợp Office Park — Block B',
    location: 'Tân Bình, TP. HCM',
    description: 'Văn phòng hạng A 14 tầng',
    startDate: '2026-01-10',
    endDate: '2027-09-30',
    progress: 18,
    status: 'on_track',
    contractValue: 268_000_000_000,
    owner: 'Diamond Holding House (DHH)',
    pm: 'Trần Thị Bình',
    avatarColor: '#15803d',
  },
]

export function userById(id: string): User | undefined {
  return USERS.find((u) => u.id === id || u.role === id)
}

export function usersByIds(ids: string[]): User[] {
  return ids.map(userById).filter(Boolean) as User[]
}

// ============================================================================
// WBS for project p1 (Diamond Park Phase 1) — used in Project view
// ============================================================================

export const WBS_P1: WBNode[] = [
  {
    id: 'w1',
    name: 'Giai đoạn 1 — Thiết kế & Phê duyệt',
    type: 'phase',
    progress: 100,
    startDate: '2025-08-01',
    endDate: '2025-11-30',
    children: [
      {
        id: 'w1.1',
        name: 'Bản vẽ thi công Kiến trúc',
        type: 'item',
        progress: 100,
        startDate: '2025-08-01',
        endDate: '2025-09-30',
        assigneeId: 'u4',
        assigneeIds: ['u4', 'u3', 'u2'],
        isCritical: true,
      },
      {
        id: 'w1.2',
        name: 'Bản vẽ thi công Kết cấu',
        type: 'item',
        progress: 100,
        startDate: '2025-08-15',
        endDate: '2025-10-15',
        assigneeId: 'u4',
        assigneeIds: ['u4', 'u2', 'u3', 'u7'],
        isCritical: true,
      },
      {
        id: 'w1.3',
        name: 'Bản vẽ thi công MEP',
        type: 'item',
        progress: 100,
        startDate: '2025-09-01',
        endDate: '2025-11-30',
        assigneeId: 'u7',
      },
    ],
  },
  {
    id: 'w2',
    name: 'Giai đoạn 2 — Thi công phần móng',
    type: 'phase',
    progress: 100,
    startDate: '2025-12-01',
    endDate: '2026-03-31',
    isCritical: true,
    children: [
      {
        id: 'w2.1',
        name: 'Cọc vách tường vây',
        type: 'item',
        progress: 100,
        startDate: '2025-12-01',
        endDate: '2026-01-15',
        assigneeId: 'u5',
        isCritical: true,
      },
      {
        id: 'w2.2',
        name: 'Đất đào & Đè vách',
        type: 'item',
        progress: 100,
        startDate: '2026-01-10',
        endDate: '2026-02-20',
        assigneeId: 'u3',
        assigneeIds: ['u3', 'u5', 'u4', 'u7', 'u1'],
        isCritical: true,
      },
      {
        id: 'w2.3',
        name: 'Bê tông đài móng T1–T4',
        type: 'item',
        progress: 100,
        startDate: '2026-02-15',
        endDate: '2026-03-31',
        assigneeId: 'u3',
        isCritical: true,
      },
    ],
  },
  {
    id: 'w3',
    name: 'Giai đoạn 3 — Thi công phần thân',
    type: 'phase',
    progress: 55,
    startDate: '2026-04-01',
    endDate: '2026-12-31',
    isCritical: true,
    children: [
      {
        id: 'w3.1',
        name: 'Tầng hầm B1, B2',
        type: 'item',
        progress: 100,
        startDate: '2026-04-01',
        endDate: '2026-05-31',
        assigneeId: 'u3',
        isCritical: true,
      },
      {
        id: 'w3.2',
        name: 'Tầng trệt + 2 tầng lửng',
        type: 'item',
        progress: 100,
        startDate: '2026-05-25',
        endDate: '2026-07-15',
        assigneeId: 'u3',
        isCritical: true,
      },
      {
        id: 'w3.3',
        name: 'Tầng 3–10 (tháp A)',
        type: 'item',
        progress: 78,
        startDate: '2026-07-10',
        endDate: '2026-10-15',
        assigneeId: 'u3',
        assigneeIds: ['u3', 'u4', 'u5', 'u7'],
        isCritical: true,
      },
      {
        id: 'w3.4',
        name: 'Tầng 11–18 (tháp A)',
        type: 'item',
        progress: 32,
        startDate: '2026-09-25',
        endDate: '2026-12-31',
        assigneeId: 'u3',
        assigneeIds: ['u3', 'u4', 'u7', 'u2'],
        isCritical: true,
      },
      {
        id: 'w3.5',
        name: 'Tầng 3–18 (tháp B)',
        type: 'item',
        progress: 18,
        startDate: '2026-08-01',
        endDate: '2027-02-28',
        assigneeId: 'u5',
      },
      {
        id: 'w3.6',
        name: 'Hệ thống MEP thô (T1–T18)',
        type: 'item',
        progress: 41,
        startDate: '2026-05-01',
        endDate: '2027-01-31',
        assigneeId: 'u7',
      },
    ],
  },
  {
    id: 'w4',
    name: 'Giai đoạn 4 — Hoàn thiện',
    type: 'phase',
    progress: 8,
    startDate: '2026-11-01',
    endDate: '2027-05-31',
    children: [
      {
        id: 'w4.1',
        name: 'Xây trát + chống thấm',
        type: 'item',
        progress: 15,
        startDate: '2026-11-01',
        endDate: '2027-02-15',
        assigneeId: 'u3',
      },
      {
        id: 'w4.2',
        name: 'Hoàn thiện nội thất',
        type: 'item',
        progress: 0,
        startDate: '2027-01-15',
        endDate: '2027-04-30',
        assigneeId: 'u5',
      },
      {
        id: 'w4.3',
        name: 'MEP hoàn thiện',
        type: 'item',
        progress: 5,
        startDate: '2026-12-01',
        endDate: '2027-04-15',
        assigneeId: 'u7',
      },
    ],
  },
  {
    id: 'w5',
    name: 'Giai đoạn 5 — Nghiệm thu & Bàn giao',
    type: 'phase',
    progress: 0,
    startDate: '2027-04-15',
    endDate: '2027-06-30',
    children: [
      {
        id: 'w5.1',
        name: 'Nghiệm thu PCCC',
        type: 'item',
        progress: 0,
        startDate: '2027-04-15',
        endDate: '2027-05-15',
        assigneeId: 'u8',
      },
      {
        id: 'w5.2',
        name: 'Nghiệm thu công trình',
        type: 'item',
        progress: 0,
        startDate: '2027-05-15',
        endDate: '2027-06-15',
      },
      {
        id: 'w5.3',
        name: 'Bàn giao cho CĐT',
        type: 'item',
        progress: 0,
        startDate: '2027-06-15',
        endDate: '2027-06-30',
      },
    ],
  },
]

/** Flatten WBS tree into a flat list with depth info — for dropdown selectors */
export interface FlatWBSNode {
  id: string
  name: string
  type: 'phase' | 'item' | 'task'
  depth: number   // 0 = phase, 1 = item, 2 = sub-task ...
  fullPath: string // e.g. "Giai đoạn 3 > Tầng 11–18 (tháp A)"
}

export function flattenWBS(nodes: WBNode[], depth = 0, parentPath = ''): FlatWBSNode[] {
  const result: FlatWBSNode[] = []
  for (const node of nodes) {
    const fullPath = parentPath ? `${parentPath} › ${node.name}` : node.name
    result.push({ id: node.id, name: node.name, type: node.type, depth, fullPath })
    if (node.children) {
      result.push(...flattenWBS(node.children, depth + 1, fullPath))
    }
  }
  return result
}

/** Map projectId → WBS tree (hiện tại chỉ có p1) */
export const WBS_BY_PROJECT: Record<string, WBNode[]> = {
  p1: WBS_P1,
}

// ============================================================================
// TASKS — Kanban
// ============================================================================

export const TASKS: Task[] = [
  {
    id: 't1',
    title: 'Rà soát bản vẽ thi công tầng 11–18 tháp A',
    description: 'Kiểm tra đồng bộ giữa bản vẽ kiến trúc, kết cấu và MEP tại tầng 11–18.',
    status: 'in_progress',
    priority: 'high',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    wbsId: 'w3.4',
    assigneeIds: ['u4', 'u3'],
    watcherIds: ['u2'],
    startDate: '2026-06-15',
    dueDate: '2026-06-24',
    tags: ['Tháp A', 'Bản vẽ'],
    attachments: 3,
    comments: 5,
    createdBy: 'u2',
  },
  {
    id: 't2',
    title: 'Đổ bê tông sàn tầng 14 tháp A',
    description: 'Phối hợp nhà thầu phụ bê tông; kiểm tra chất lượng cốt thép trước khi đổ.',
    status: 'in_progress',
    priority: 'critical',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    wbsId: 'w3.4',
    assigneeIds: ['u3'],
    watcherIds: ['u2', 'u5'],
    startDate: '2026-06-18',
    dueDate: '2026-06-22',
    tags: ['Bê tông', 'Tháp A'],
    attachments: 2,
    comments: 8,
    createdBy: 'u2',
  },
  {
    id: 't3',
    title: 'Lắp đặt ống dẫn nước tầng 9–10 tháp A',
    description: 'Thi công ống cấp nước lạnh/nóng và ống thoát nước theo bản vẽ MEP.',
    status: 'todo',
    priority: 'normal',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    wbsId: 'w3.6',
    assigneeIds: ['u7', 'u5'],
    watcherIds: ['u2'],
    startDate: '2026-06-22',
    dueDate: '2026-07-05',
    tags: ['MEP', 'Tháp A'],
    attachments: 1,
    comments: 2,
    createdBy: 'u2',
  },
  {
    id: 't4',
    title: 'Kiểm tra chất lượng vách vây tầng hầm B2',
    description: 'Đo đạc biến dạng vách vây, đối chiếu với ngưỡng cảnh báo.',
    status: 'review',
    priority: 'high',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    wbsId: 'w2.1',
    assigneeIds: ['u3'],
    watcherIds: ['u2', 'u4'],
    startDate: '2026-06-10',
    dueDate: '2026-06-20',
    tags: ['Vách vây', 'QC'],
    attachments: 4,
    comments: 6,
    createdBy: 'u4',
  },
  {
    id: 't5',
    title: 'Cập nhật tiến độ Gantt tuần 25',
    description: 'Nhập % hoàn thành thực tế cho các hạng mục; làm mới đường găng.',
    status: 'todo',
    priority: 'normal',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u2'],
    watcherIds: ['u1'],
    startDate: '2026-06-21',
    dueDate: '2026-06-21',
    tags: ['Báo cáo'],
    attachments: 0,
    comments: 0,
    createdBy: 'u1',
  },
  {
    id: 't6',
    title: 'Phê duyệt biên bản nghiệm thu PCCC tầng hầm',
    description: 'Phê duyệt hồ sơ nghiệm thu hệ thống PCCC tại tầng hầm B1, B2.',
    status: 'review',
    priority: 'critical',
    kind: 'assigned',
    projectId: 'p2',
    projectName: 'Garden Mall',
    assigneeIds: ['u2', 'u8'],
    watcherIds: ['u1'],
    startDate: '2026-06-15',
    dueDate: '2026-06-19',
    tags: ['PCCC', 'Nghiệm thu'],
    attachments: 6,
    comments: 11,
    createdBy: 'u1',
  },
  {
    id: 't7',
    title: 'Yêu cầu thanh toán cột mốc #4 — Garden Mall',
    description: 'Chuẩn bị hồ sơ yêu cầu thanh toán mốc nghiệm thu tầng 3.',
    status: 'in_progress',
    priority: 'high',
    kind: 'assigned',
    projectId: 'p2',
    projectName: 'Garden Mall',
    assigneeIds: ['u6'],
    watcherIds: ['u2', 'u1'],
    startDate: '2026-06-17',
    dueDate: '2026-06-26',
    tags: ['Thanh toán', 'Nghiệm thu'],
    attachments: 2,
    comments: 3,
    createdBy: 'u2',
  },
  {
    id: 't8',
    title: 'Lập dự toán chi phí Giai đoạn 4 — Diamond Park',
    description: 'Lập Budget chi tiết theo 5 khoản mục cho giai đoạn hoàn thiện.',
    status: 'todo',
    priority: 'high',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u6'],
    watcherIds: ['u2', 'u1'],
    startDate: '2026-06-25',
    dueDate: '2026-07-10',
    tags: ['Ngân sách', 'Dự toán'],
    attachments: 0,
    comments: 1,
    createdBy: 'u1',
  },
  {
    id: 't9',
    title: 'Theo dõi trượt tiến độ Riverside Tower',
    description: 'Đề xuất phương án gom nguồn lực để giảm trễ 14 ngày.',
    status: 'in_progress',
    priority: 'critical',
    kind: 'assigned',
    projectId: 'p3',
    projectName: 'Riverside Tower',
    assigneeIds: ['u2'],
    watcherIds: ['u1'],
    startDate: '2026-06-10',
    dueDate: '2026-06-23',
    tags: ['Trễ tiến độ', 'Khắc phục'],
    attachments: 1,
    comments: 9,
    createdBy: 'u1',
  },
  {
    id: 't10',
    title: 'Bàn giao bản vẽShop drawing tháp B',
    description: 'Bàn giao cho nhà thầu phụ thi công tháp B.',
    status: 'done',
    priority: 'normal',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u4'],
    watcherIds: ['u2', 'u5'],
    startDate: '2026-05-20',
    dueDate: '2026-06-05',
    tags: ['Bản vẽ', 'Tháp B'],
    attachments: 8,
    comments: 4,
    createdBy: 'u2',
  },
  {
    id: 't11',
    title: 'Họp tiến độ tuần với CĐT Diamond Park',
    description: 'Trình bày tiến độ, vướng mắc, đề xuất với Chủ đầu tư.',
    status: 'done',
    priority: 'high',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u2'],
    watcherIds: ['u1'],
    startDate: '2026-06-17',
    dueDate: '2026-06-17',
    tags: ['Họp', 'CĐT'],
    attachments: 1,
    comments: 0,
    createdBy: 'u1',
  },
  {
    id: 't12',
    title: 'Nhập phiếu chi vật tư tháng 6 — Diamond Park',
    description: 'Nhập 23 phiếu chi vật tư vào hệ thống Costing.',
    status: 'todo',
    priority: 'normal',
    kind: 'assigned',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u6'],
    watcherIds: ['u2'],
    startDate: '2026-06-22',
    dueDate: '2026-06-28',
    tags: ['Chi phí', 'Vật tư'],
    attachments: 23,
    comments: 0,
    createdBy: 'u2',
  },
  // ---------- Personal Tasks (cá nhân tự note) ----------
  {
    id: 't13',
    title: 'Nhắc anh Dũng gửi báo giá thép tháng 7',
    description: 'Gọi điện hoặc nhắn Zalo cho KS Dũng lấy bảng giá thép mới.',
    status: 'todo',
    priority: 'normal',
    kind: 'personal',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u3'],
    watcherIds: [],
    startDate: '2026-06-23',
    dueDate: '2026-06-25',
    tags: ['Nhắc việc'],
    attachments: 0,
    comments: 0,
    createdBy: 'u3',
  },
  {
    id: 't14',
    title: 'Kiểm tra lại hợp đồng thầu phụ MEP',
    description: 'Xem lại các điều khoản thanh toán theo đợt, đối chiếu phụ lục giá.',
    status: 'in_progress',
    priority: 'high',
    kind: 'personal',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u2'],
    watcherIds: [],
    startDate: '2026-06-20',
    dueDate: '2026-06-24',
    tags: ['Hợp đồng', 'Ghi chú'],
    attachments: 0,
    comments: 0,
    createdBy: 'u2',
  },
  {
    id: 't15',
    title: 'Mua đồ bảo hộ mới cho đội thi công tầng 15',
    description: 'Mũ bảo hiểm, găng tay, giày — liên hệ bộ phận mua sắm.',
    status: 'todo',
    priority: 'low',
    kind: 'personal',
    projectId: 'p1',
    projectName: 'Diamond Park — Phase 1',
    assigneeIds: ['u3'],
    watcherIds: [],
    startDate: '2026-06-22',
    dueDate: '2026-06-30',
    tags: ['An toàn', 'Nhắc việc'],
    attachments: 0,
    comments: 0,
    createdBy: 'u3',
  },
]

// ============================================================================
// DOCUMENTS — Module 3
// ============================================================================

export const DOC_FOLDERS: DocFolder[] = [
  { id: 'f1', name: 'Pháp lý', icon: 'scale' },
  { id: 'f2', name: 'Bản vẽ', icon: 'ruler' },
  { id: 'f2a', name: 'Kiến trúc', icon: 'ruler', parentId: 'f2' },
  { id: 'f2b', name: 'Kết cấu', icon: 'ruler', parentId: 'f2' },
  { id: 'f2c', name: 'MEP', icon: 'ruler', parentId: 'f2' },
  { id: 'f3', name: 'Nhật ký thi công', icon: 'book-open' },
  { id: 'f4', name: 'Nghiệm thu', icon: 'clipboard-check' },
  { id: 'f5', name: 'Hợp đồng thầu phụ', icon: 'file-signature' },
  { id: 'f6', name: 'Tài liệu tùy chỉnh — QC', icon: 'folder-plus', custom: true },
]

export const DOC_FILES: DocFile[] = [
  { id: 'd1', name: 'Bản vẽ thi công KT Tháp A — Tầng 11-18', ext: 'dwg', sizeMB: 24.5, version: 3, status: 'published', folderId: 'f2b', uploadedBy: 'Lê Hoàng Cường', uploadedAt: '2026-06-15T09:30:00', tags: ['Tháp A', 'KT'], wbsId: 'w3.4' },
  { id: 'd2', name: 'Shop drawing MEP Tầng 9-10', ext: 'dwg', sizeMB: 18.2, version: 2, status: 'reviewing', folderId: 'f2c', uploadedBy: 'Đặng Thị Giang', uploadedAt: '2026-06-18T14:15:00', tags: ['MEP', 'Tháp A'], wbsId: 'w3.6' },
  { id: 'd3', name: 'Biên bản nghiệm thu PCCC Tầng hầm B1', ext: 'pdf', sizeMB: 2.4, version: 1, status: 'published', folderId: 'f4', uploadedBy: 'Bùi Hoàng Hải', uploadedAt: '2026-06-12T16:45:00', tags: ['PCCC', 'Nghiệm thu'], wbsId: 'w3.1' },
  { id: 'd4', name: 'Hợp đồng thầu phụ MEP — Công ty Hoàng Phát', ext: 'pdf', sizeMB: 5.1, version: 1, status: 'published', folderId: 'f5', uploadedBy: 'Trần Thị Bình', uploadedAt: '2025-09-20T10:00:00', tags: ['Hợp đồng', 'MEP'] },
  { id: 'd5', name: 'Nhật ký thi công tuần 25/2026', ext: 'docx', sizeMB: 0.8, version: 1, status: 'draft', folderId: 'f3', uploadedBy: 'Lê Hoàng Cường', uploadedAt: '2026-06-21T08:00:00', tags: ['Nhật ký', 'Tuần 25'] },
  { id: 'd6', name: 'Bản vẽ kiến trúc mặt bằng tầng 14', ext: 'dwg', sizeMB: 12.7, version: 4, status: 'published', folderId: 'f2a', uploadedBy: 'Phạm Minh Dũng', uploadedAt: '2026-06-10T11:20:00', tags: ['Kiến trúc', 'Tháp A'], wbsId: 'w3.4' },
  { id: 'd7', name: 'Ảnh hiện trường — Đổ bê tông sàn T14', ext: 'jpg', sizeMB: 8.3, version: 1, status: 'published', folderId: 'f3', uploadedBy: 'Lê Hoàng Cường', uploadedAt: '2026-06-20T15:30:00', tags: ['Hiện trường', 'Bê tông'] },
  { id: 'd8', name: 'Báo cáo tiến độ tháng 5/2026', ext: 'pdf', sizeMB: 3.2, version: 2, status: 'published', folderId: 'f1', uploadedBy: 'Trần Thị Bình', uploadedAt: '2026-06-05T17:00:00', tags: ['Báo cáo', 'Tháng 5'] },
  { id: 'd9', name: 'Bảng khối lượng vật tư tháng 6', ext: 'xlsx', sizeMB: 1.1, version: 1, status: 'reviewing', folderId: 'f6', uploadedBy: 'Vũ Quang Phú', uploadedAt: '2026-06-19T13:45:00', tags: ['Vật tư', 'KHLC'] },
  { id: 'd10', name: 'Video nghiệm thống PCCC B2', ext: 'mp4', sizeMB: 145.2, version: 1, status: 'published', folderId: 'f4', uploadedBy: 'Bùi Hoàng Hải', uploadedAt: '2026-06-13T10:15:00', tags: ['PCCC', 'Video'] },
  { id: 'd11', name: 'Bản vẽ shop drawing Tháp B (cũ)', ext: 'dxf', sizeMB: 9.4, version: 1, status: 'replaced', folderId: 'f2a', uploadedBy: 'Phạm Minh Dũng', uploadedAt: '2026-05-15T09:00:00', tags: ['Tháp B', 'Bản vẽ'] },
  { id: 'd12', name: 'Hợp đồng thi công phần móng', ext: 'pdf', sizeMB: 6.8, version: 1, status: 'published', folderId: 'f5', uploadedBy: 'Trần Thị Bình', uploadedAt: '2025-11-15T14:00:00', tags: ['Hợp đồng', 'Móng'] },
]

// ============================================================================
// PAYMENTS — Module 4
// ============================================================================

export const PAYMENTS: PaymentMilestone[] = [
  { id: 'm1', projectId: 'p1', name: 'Tạm ứng 15%', wbsName: 'Hợp đồng thi công', conditionPct: 0, currentPct: 100, amount: 72_750_000_000, expectedDate: '2025-08-15', status: 'paid', acceptanceDossier: true, history: [
    { action: 'Tạo cột mốc', actor: 'Trần Thị Bình', at: '2025-08-01' },
    { action: 'Yêu cầu nghiệm thu', actor: 'Trần Thị Bình', at: '2025-08-10' },
    { action: 'Phê duyệt nghiệm thu', actor: 'Trần Thị Bình', at: '2025-08-14' },
    { action: 'Xác nhận thanh toán', actor: 'Nguyễn Văn An', at: '2025-08-15' },
  ]},
  { id: 'm2', projectId: 'p1', name: 'Hoàn thành phần móng', wbsName: 'Giai đoạn 2 — Thi công phần móng', conditionPct: 100, currentPct: 100, amount: 87_300_000_000, expectedDate: '2026-04-15', status: 'paid', acceptanceDossier: true, history: [
    { action: 'Tạo cột mốc', actor: 'Trần Thị Bình', at: '2025-12-01' },
    { action: 'Đủ điều kiện', actor: 'Hệ thống', at: '2026-03-31' },
    { action: 'Yêu cầu nghiệm thu', actor: 'Lê Hoàng Cường', at: '2026-04-01' },
    { action: 'Phê duyệt nghiệm thu', actor: 'Trần Thị Bình', at: '2026-04-08' },
    { action: 'Xác nhận thanh toán', actor: 'Vũ Quang Phú', at: '2026-04-15' },
  ]},
  { id: 'm3', projectId: 'p1', name: 'Hoàn thành tầng trệt + lửng', wbsName: 'Tầng trệt + 2 tầng lửng', conditionPct: 100, currentPct: 100, amount: 58_200_000_000, expectedDate: '2026-07-20', status: 'approved', acceptanceDossier: true, history: [
    { action: 'Đủ điều kiện', actor: 'Hệ thống', at: '2026-07-15' },
    { action: 'Yêu cầu nghiệm thu', actor: 'Lê Hoàng Cường', at: '2026-07-16' },
    { action: 'Phê duyệt nghiệm thu', actor: 'Trần Thị Bình', at: '2026-07-19' },
  ]},
  { id: 'm4', projectId: 'p1', name: 'Hoàn thành 50% phần thân', wbsName: 'Giai đoạn 3 — Thi công phần thân', conditionPct: 50, currentPct: 55, amount: 96_100_000_000, expectedDate: '2026-08-10', status: 'requested', acceptanceDossier: true, history: [
    { action: 'Đủ điều kiện', actor: 'Hệ thống', at: '2026-06-18' },
    { action: 'Yêu cầu nghiệm thu', actor: 'Lê Hoàng Cường', at: '2026-06-20' },
  ]},
  { id: 'm5', projectId: 'p1', name: 'Hoàn thành phần thân tháp A', wbsName: 'Tầng 11–18 (tháp A)', conditionPct: 100, currentPct: 32, amount: 102_400_000_000, expectedDate: '2026-12-31', status: 'not_due', history: []},
  { id: 'm6', projectId: 'p1', name: 'Hoàn thành MEP thô', wbsName: 'Hệ thống MEP thô (T1–T18)', conditionPct: 80, currentPct: 41, amount: 38_800_000_000, expectedDate: '2027-01-15', status: 'not_due', history: []},
  { id: 'm7', projectId: 'p1', name: 'Hoàn thiện & Bàn giao', wbsName: 'Giai đoạn 5 — Nghiệm thu & Bàn giao', conditionPct: 100, currentPct: 0, amount: 109_125_000_000, expectedDate: '2027-06-30', status: 'not_due', history: []},
]

// ============================================================================
// COSTING — Module 7
// ============================================================================

export const BUDGETS: BudgetRow[] = [
  { wbsId: 'w2', wbsName: 'Giai đoạn 2 — Thi công phần móng', category: 'materials', budget: 38_500_000_000, actual: 39_200_000_000 },
  { wbsId: 'w2', wbsName: 'Giai đoạn 2 — Thi công phần móng', category: 'labor', budget: 12_800_000_000, actual: 12_650_000_000 },
  { wbsId: 'w2', wbsName: 'Giai đoạn 2 — Thi công phần móng', category: 'equipment', budget: 8_400_000_000, actual: 7_950_000_000 },
  { wbsId: 'w2', wbsName: 'Giai đoạn 2 — Thi công phần móng', category: 'subcontract', budget: 24_500_000_000, actual: 24_700_000_000 },
  { wbsId: 'w2', wbsName: 'Giai đoạn 2 — Thi công phần móng', category: 'overhead', budget: 4_200_000_000, actual: 4_180_000_000 },
  { wbsId: 'w3', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'materials', budget: 96_800_000_000, actual: 51_400_000_000 },
  { wbsId: 'w3', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'labor', budget: 38_500_000_000, actual: 21_200_000_000 },
  { wbsId: 'w3', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'equipment', budget: 14_200_000_000, actual: 7_950_000_000 },
  { wbsId: 'w3', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'subcontract', budget: 58_300_000_000, actual: 32_100_000_000 },
  { wbsId: 'w3', wbsName: 'Giai đoạn 3 — Thi công phần thân', category: 'overhead', budget: 11_500_000_000, actual: 6_180_000_000 },
  { wbsId: 'w4', wbsName: 'Giai đoạn 4 — Hoàn thiện', category: 'materials', budget: 42_500_000_000, actual: 6_400_000_000 },
  { wbsId: 'w4', wbsName: 'Giai đoạn 4 — Hoàn thiện', category: 'labor', budget: 18_200_000_000, actual: 2_700_000_000 },
  { wbsId: 'w4', wbsName: 'Giai đoạn 4 — Hoàn thiện', category: 'equipment', budget: 3_800_000_000, actual: 580_000_000 },
  { wbsId: 'w4', wbsName: 'Giai đoạn 4 — Hoàn thiện', category: 'subcontract', budget: 26_500_000_000, actual: 3_900_000_000 },
  { wbsId: 'w4', wbsName: 'Giai đoạn 4 — Hoàn thiện', category: 'overhead', budget: 5_200_000_000, actual: 780_000_000 },
]

// ============================================================================
// RECEIVABLES / PAYABLES — Module 8
// ============================================================================

export const INVOICES: Invoice[] = [
  { id: 'inv1', number: 'PT-2026-0042', projectId: 'p1', projectName: 'Diamond Park — Phase 1', partnerName: 'Diamond Holding House (DHH)', partnerType: 'owner', issueDate: '2026-04-15', dueDate: '2026-05-15', subtotal: 87_300_000_000, vatRate: 10, vatAmount: 8_730_000_000, total: 96_030_000_000, paidAmount: 96_030_000_000, status: 'not_due', kind: 'receivable' },
  { id: 'inv2', number: 'PT-2026-0058', projectId: 'p1', projectName: 'Diamond Park — Phase 1', partnerName: 'Diamond Holding House (DHH)', partnerType: 'owner', issueDate: '2026-07-19', dueDate: '2026-08-19', subtotal: 58_200_000_000, vatRate: 10, vatAmount: 5_820_000_000, total: 64_020_000_000, paidAmount: 0, status: 'not_due', kind: 'receivable' },
  { id: 'inv3', number: 'PT-2026-0061', projectId: 'p2', projectName: 'Garden Mall', partnerName: 'Diamond Holding House (DHH)', partnerType: 'owner', issueDate: '2026-05-10', dueDate: '2026-06-10', subtotal: 102_500_000_000, vatRate: 10, vatAmount: 10_250_000_000, total: 112_750_000_000, paidAmount: 60_000_000_000, status: 'overdue_1_30', kind: 'receivable' },
  { id: 'inv4', number: 'PT-2026-0048', projectId: 'p3', projectName: 'Riverside Tower', partnerName: 'Diamond Holding House (DHH)', partnerType: 'owner', issueDate: '2026-03-20', dueDate: '2026-04-20', subtotal: 45_800_000_000, vatRate: 10, vatAmount: 4_580_000_000, total: 50_380_000_000, paidAmount: 20_000_000_000, status: 'overdue_61_90', kind: 'receivable' },
  { id: 'inv5', number: 'PT-2025-0188', projectId: 'p3', projectName: 'Riverside Tower', partnerName: 'Diamond Holding House (DHH)', partnerType: 'owner', issueDate: '2026-01-15', dueDate: '2026-02-15', subtotal: 38_200_000_000, vatRate: 10, vatAmount: 3_820_000_000, total: 42_020_000_000, paidAmount: 10_000_000_000, status: 'overdue_90_plus', kind: 'receivable' },
  { id: 'inv6', number: 'PT-2026-0072', projectId: 'p1', projectName: 'Diamond Park — Phase 1', partnerName: 'Công ty Hoàng Phát (MEP)', partnerType: 'subcontractor', issueDate: '2026-05-25', dueDate: '2026-06-25', subtotal: 12_500_000_000, vatRate: 8, vatAmount: 1_000_000_000, total: 13_500_000_000, paidAmount: 0, status: 'not_due', kind: 'payable' },
  { id: 'inv7', number: 'PT-2026-0069', projectId: 'p1', projectName: 'Diamond Park — Phase 1', partnerName: 'Công ty Bê tông Sài Gòn', partnerType: 'supplier', issueDate: '2026-04-30', dueDate: '2026-05-30', subtotal: 18_700_000_000, vatRate: 10, vatAmount: 1_870_000_000, total: 20_570_000_000, paidAmount: 0, status: 'overdue_1_30', kind: 'payable' },
  { id: 'inv8', number: 'PT-2026-0065', projectId: 'p2', projectName: 'Garden Mall', partnerName: 'Công ty Thép Hòa Phát', partnerType: 'supplier', issueDate: '2026-04-10', dueDate: '2026-05-10', subtotal: 25_400_000_000, vatRate: 10, vatAmount: 2_540_000_000, total: 27_940_000_000, paidAmount: 0, status: 'overdue_31_60', kind: 'payable' },
  { id: 'inv9', number: 'PT-2026-0078', projectId: 'p1', projectName: 'Diamond Park — Phase 1', partnerName: 'Công ty Hoàng Phát (MEP)', partnerType: 'subcontractor', issueDate: '2026-06-05', dueDate: '2026-07-05', subtotal: 8_900_000_000, vatRate: 8, vatAmount: 712_000_000, total: 9_612_000_000, paidAmount: 0, status: 'not_due', kind: 'payable' },
]

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', kind: 'overdue', title: 'Công việc quá hạn', body: '"Phê duyệt biên bản nghiệm thu PCCC tầng hầm" quá hạn 1 ngày', at: '2026-06-21T08:30:00', read: false, severity: 'danger' },
  { id: 'n2', kind: 'due_soon', title: 'Sắp đến hạn — 1 giờ', body: '"Đổ bê tông sàn tầng 14 tháp A" còn 1 giờ', at: '2026-06-21T08:00:00', read: false, severity: 'warning' },
  { id: 'n3', kind: 'cost_alert', title: 'Cảnh báo vượt chi phí', body: 'Hạng mục "Thi công phần móng — Vật tư" vượt ngân sách 1,8% (700 tr ₫)', at: '2026-06-20T16:45:00', read: false, severity: 'danger' },
  { id: 'n4', kind: 'payment', title: 'Cột mốc thanh toán đến hạn', body: 'Milestone "Hoàn thành 50% phần thân" đủ điều kiện — đang chờ phê duyệt', at: '2026-06-20T10:15:00', read: true, severity: 'info' },
  { id: 'n5', kind: 'assigned', title: 'Công việc mới được giao', body: 'Trần Thị Bình giao cho bạn: "Nhập phiếu chi vật tư tháng 6"', at: '2026-06-20T09:30:00', read: true, severity: 'info' },
  { id: 'n6', kind: 'acceptance', title: 'Yêu cầu nghiệm thu mới', body: 'Lê Hoàng Cường đã tạo yêu cầu nghiệm thu cho cột mốc "Hoàn thành 50% phần thân"', at: '2026-06-20T08:00:00', read: true, severity: 'info' },
  { id: 'n7', kind: 'due_soon', title: 'Sắp đến hạn — 1 ngày', body: '"Cập nhật tiến độ Gantt tuần 25" đến hạn ngày 21/06/2026', at: '2026-06-19T17:00:00', read: true, severity: 'warning' },
  { id: 'n8', kind: 'overdue', title: 'Công nợ quá hạn 31-60 ngày', body: 'Hóa đơn PT-2026-0048 (CĐT — Riverside Tower) quá hạn 31-60 ngày, dư nợ 30.380.000.000 ₫', at: '2026-06-19T14:20:00', read: true, severity: 'danger' },
]

// ============================================================================
// ROLE PERMISSION MATRIX — Module 5
// ============================================================================

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'pay' | 'invite'

export interface PermissionMatrixEntry {
  action: PermissionAction
  scope: 'project' | 'task' | 'document' | 'payment' | 'costing' | 'receivable' | 'member'
  // role -> allowed
  roles: Record<Role, boolean>
}

export const PERMISSION_MATRIX: { scope: string; action: PermissionAction; label: string; allowed: Role[] }[] = [
  { scope: 'Dự án', action: 'create', label: 'Tạo dự án', allowed: ['Admin', 'Owner'] },
  { scope: 'Dự án', action: 'edit', label: 'Sửa dự án', allowed: ['Admin', 'Owner', 'PM'] },
  { scope: 'Dự án', action: 'delete', label: 'Xóa dự án', allowed: ['Admin', 'Owner'] },
  { scope: 'Công việc', action: 'create', label: 'Tạo công việc', allowed: ['Admin', 'Owner', 'PM', 'Engineer'] },
  { scope: 'Công việc', action: 'edit', label: 'Sửa công việc', allowed: ['Admin', 'Owner', 'PM', 'Engineer'] },
  { scope: 'Công việc', action: 'delete', label: 'Xóa công việc', allowed: ['Admin', 'PM'] },
  { scope: 'Tài liệu', action: 'view', label: 'Xem tài liệu', allowed: ['Admin', 'Owner', 'PM', 'Engineer', 'Subcontractor', 'Accountant', 'Viewer'] },
  { scope: 'Tài liệu', action: 'create', label: 'Tải lên tài liệu', allowed: ['Admin', 'Owner', 'PM', 'Engineer', 'Subcontractor'] },
  { scope: 'Tài liệu', action: 'delete', label: 'Xóa tài liệu', allowed: ['Admin', 'PM'] },
  { scope: 'Thanh toán', action: 'approve', label: 'Phê duyệt nghiệm thu', allowed: ['Admin', 'Owner', 'PM'] },
  { scope: 'Thanh toán', action: 'pay', label: 'Xác nhận thanh toán', allowed: ['Admin', 'Owner', 'Accountant'] },
  { scope: 'Chi phí', action: 'view', label: 'Xem chi phí', allowed: ['Admin', 'Owner', 'PM', 'Accountant'] },
  { scope: 'Chi phí', action: 'edit', label: 'Lập/Ghi nhận chi phí', allowed: ['Admin', 'Accountant'] },
  { scope: 'Công nợ', action: 'view', label: 'Xem công nợ', allowed: ['Admin', 'Owner', 'PM', 'Accountant'] },
  { scope: 'Công nợ', action: 'view', label: 'Xem công nợ (Subcontractor: chỉ của mình)', allowed: ['Subcontractor'] },
  { scope: 'Thành viên', action: 'invite', label: 'Mời thành viên', allowed: ['Admin', 'Owner', 'PM'] },
]

// ============================================================================
// PERMISSION HELPER — simulates RBAC 3-tier (Tổ chức → Dự án → WBS)
// ============================================================================

export function can(role: Role, scope: string, action: PermissionAction): boolean {
  // Subcontractor: explicit denial on financial data per FR-25 criterion 8 + 11
  if (role === 'Subcontractor' && (scope === 'Chi phí' || scope === 'Công nợ')) return false
  if (role === 'Viewer') {
    // Viewer only allowed 'view'
    return action === 'view'
  }
  const entry = PERMISSION_MATRIX.find((e) => e.scope === scope && e.action === action)
  if (!entry) return false
  return entry.allowed.includes(role)
}
