import { useState } from "react";
import { AppShell, type ViewKey } from "@/components/constructos/app-shell/app-shell";
import { DashboardView } from "@/components/constructos/dashboard/dashboard-view";
import { TasksView } from "@/components/constructos/tasks/tasks-view";
import { ProjectsView } from "@/components/constructos/projects/projects-view";
import { DocumentsView } from "@/components/constructos/documents/documents-view";
import { PaymentsView } from "@/components/constructos/payments/payments-view";
import { CostingView } from "@/components/constructos/costing/costing-view";
import { ReceivablesView } from "@/components/constructos/receivables/receivables-view";
import { TeamView } from "@/components/constructos/team/team-view";
import { NotificationsCenter } from "@/components/constructos/notifications/notifications-view";
import { RoleSwitcher } from "@/components/constructos/role-switcher/role-switcher";
import {
  NOTIFICATIONS,
  ROLE_LABELS,
  USERS,
  type Role,
} from "@/components/constructos/data";

export default function App() {
  const [view, setView] = useState<ViewKey>("dashboard");
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentUser, setCurrentUser] = useState(USERS[1]);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const isFinancialRestricted = currentUser.role === "Subcontractor";

  function handleNavigate(v: string) {
    if ((v === "costing" || v === "receivables") && isFinancialRestricted) {
      return;
    }
    setView(v as ViewKey);
  }

  return (
    <>
      {showNotifications ? (
        <NotificationsCenter
          onClose={() => setShowNotifications(false)}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
        />
      ) : (
        <AppShell
          current={view}
          onNavigate={handleNavigate}
          unreadNotifications={unreadCount}
          currentUser={{
            initials: currentUser.initials,
            color: currentUser.color,
            name: currentUser.name,
            roleLabel: ROLE_LABELS[currentUser.role as Role],
          }}
          onOpenNotifications={() => setShowNotifications(true)}
          onSwitchUser={() => setShowRoleSwitcher(true)}
          onSwitchRole={() => setShowRoleSwitcher(true)}
        >
          {view === "dashboard" && <DashboardView onNavigate={handleNavigate} />}
          {view === "tasks" && <TasksView currentUser={currentUser} />}
          {view === "projects" && <ProjectsView />}
          {view === "documents" && <DocumentsView />}
          {view === "payments" && <PaymentsView />}
          {view === "costing" &&
            (isFinancialRestricted ? (
              <AccessDenied role={currentUser.role} module="Chi phi" />
            ) : (
              <CostingView />
            ))}
          {view === "receivables" &&
            (isFinancialRestricted ? (
              <AccessDenied role={currentUser.role} module="Cong no" />
            ) : (
              <ReceivablesView />
            ))}
          {view === "team" && <TeamView />}
        </AppShell>
      )}

      {showRoleSwitcher && (
        <RoleSwitcher
          onClose={() => setShowRoleSwitcher(false)}
          currentUser={currentUser}
          onSwitch={setCurrentUser}
        />
      )}
    </>
  );
}

function AccessDenied({ role, module }: { role: Role; module: string }) {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="text-smol mb-1 font-semibold">Tu choi truy cap</h3>
        <p className="text-mini leading-relaxed text-muted-foreground">
          Vai tro <strong>{ROLE_LABELS[role]}</strong> khong co quyen truy cap
          module <strong>{module}</strong>.
        </p>
        <p className="mt-3 text-[11px] text-muted-foreground/70">
          Nhan "Doi vai tro" tren thanh topbar de xem truoc voi vai tro khac.
        </p>
      </div>
    </div>
  );
}
