import {
  FileText,
  FileImage,
  FileSpreadsheet,
  FileVideo,
} from 'lucide-react'

export const EXT_ICONS = {
  pdf: { Icon: FileText, color: 'text-danger' },
  dwg: { Icon: FileImage, color: 'text-info' },
  dxf: { Icon: FileImage, color: 'text-info' },
  docx: { Icon: FileText, color: 'text-primary' },
  xlsx: { Icon: FileSpreadsheet, color: 'text-success' },
  jpg: { Icon: FileImage, color: 'text-warning' },
  png: { Icon: FileImage, color: 'text-warning' },
  mp4: { Icon: FileVideo, color: 'text-purple-600' },
} as const

export const DOC_STATUS_LABELS = {
  draft: 'Nháp',
  reviewing: 'Đang duyệt',
  published: 'Đã phát hành',
  replaced: 'Đã thay thế',
} as const

export const DOC_STATUS_STYLES = {
  draft: 'bg-muted text-muted-foreground border-border',
  reviewing: 'bg-warning/10 text-warning border-warning/30 dark:text-warning',
  published: 'bg-success/10 text-success border-success/20',
  replaced: 'bg-muted/50 text-muted-foreground/70 border-border line-through',
} as const
