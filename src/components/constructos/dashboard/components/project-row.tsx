import { ProgressBar, ProjectStatusBadge } from '../../ui-bits'
import { fmtDate, vndCompact, type Project } from '../../data'

export function ProjectRow({
  project,
  onNavigate,
}: {
  project: Project
  onNavigate: (v: string) => void
}) {
  return (
    <button
      onClick={() => onNavigate('projects')}
      className="w-full text-left px-4 py-3 hover:bg-accent/40 row-hover"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-md flex items-center justify-center text-white text-mini font-bold flex-shrink-0"
          style={{ backgroundColor: project.avatarColor }}
        >
          {project.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div className="text-smol font-medium truncate">{project.name}</div>
            <ProjectStatusBadge status={project.status} />
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
            <span>{project.location}</span>
            <span>·</span>
            <span>PM: {project.pm}</span>
            <span>·</span>
            <span className="text-mono-num">{fmtDate(project.startDate)} → {fmtDate(project.endDate)}</span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <ProgressBar value={project.progress} status={project.status} className="flex-1" />
            <span className="text-mono-num text-mini font-medium tabular-nums w-9 text-right">{project.progress}%</span>
            <span className="text-[11px] text-muted-foreground text-mono-num tabular-nums min-w-[130px] text-right">
              {vndCompact(project.contractValue * (project.progress / 100))} / {vndCompact(project.contractValue)}
            </span>
          </div>
        </div>
      </div>
    </button>
  )
}
