import {
  Activity,
  LogOut,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  adminService,
  type AdminStats,
  type AuditEntry,
} from "../services/adminService";

export function AdminDashboardPage() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<AdminStats | null>(
    null
  );

  const [recentEvents, setRecentEvents] = useState<
    AuditEntry[]
  >([]);

  useEffect(() => {
    adminService
      .stats()
      .then(setStats)
      .catch((err: unknown) =>
        console.error("Failed to load admin stats", err)
      );

    adminService
      .logs()
      .then((logs) => setRecentEvents(logs.slice(0, 5)))
      .catch((err: unknown) =>
        console.error("Failed to load activity", err)
      );
  }, []);

  return (
    <div className="admin-layout">

      {/* ADMIN SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-brand">
          <ShieldCheck size={26} />

          <div>
            <strong>BRAIN MRI</strong>
            <span>ADMIN PORTAL</span>
          </div>
        </div>

        <nav className="admin-navigation">

          <button
            type="button"
            className="admin-nav-item active"
          >
            <Activity size={18} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/users")}
          >
            <Users size={18} />
            <span>User Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/audit")}
          >
            <ShieldCheck size={18} />
            <span>Audit History</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/login", { replace: true })}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </nav>

      </aside>

      {/* MAIN */}
      <main className="admin-main">

        {/* HEADER */}
        <header className="admin-header">

          <div>
            <p className="admin-eyebrow">
              SYSTEM ADMINISTRATION
            </p>

            <h1>
              Admin Dashboard
            </h1>

            <p>
              Monitor users, MRI cases, reports and system
              activity.
            </p>
          </div>

          <button
            type="button"
            className="admin-primary-button"
            onClick={() =>
            navigate("/admin/doctors/add")
          }
        >
          <Stethoscope size={16} />
          Add Doctor
        </button>

        </header>

        {/* STATISTICS */}
        <section className="admin-stat-grid">

          <AdminStatCard
            title="Total Users"
            value={String(stats?.totalUsers ?? 0)}
            icon={<Users size={21} />}
          />

          <AdminStatCard
            title="Active Clinicians"
            value={String(stats?.clinicians ?? 0)}
            icon={<Stethoscope size={21} />}
          />

        </section>

        {/* SYSTEM OVERVIEW */}
        <section className="admin-panel">

          <div className="admin-panel-header">
            <div>
              <p className="section-label">
                SYSTEM OVERVIEW
              </p>

              <h2>
                Current Activity
              </h2>
            </div>
          </div>

          <div className="admin-overview-grid">

            <div className="admin-overview-card">

              <strong>
                Active Clinicians
              </strong>

              <span>
                {stats?.clinicians ?? 0}
              </span>

              <p>
                Currently active clinical accounts
              </p>

            </div>

            <div className="admin-overview-card">

              <strong>
                System Status
              </strong>

              <span className="status-online">
                Operational
              </span>

              <p>
                All core services are currently running
              </p>

            </div>

          </div>

        </section>

        {/* RECENT ACTIVITY */}
        <section className="admin-panel">

          <div className="admin-panel-header">

            <div>
              <p className="section-label">
                RECENT ACTIVITY
              </p>

              <h2>
                System Events
              </h2>
            </div>

          </div>

          <div className="admin-activity-list">

            {recentEvents.length === 0 && (
              <p className="table-empty-state">
                No recent system activity.
              </p>
            )}

            {recentEvents.map((event) => (
              <AdminActivity
                key={event.id}
                action={event.details || event.action}
                user={event.user}
                time={event.timestamp}
              />
            ))}

          </div>

        </section>

      </main>
    </div>
  );
}

function AdminStatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="admin-stat-card">

      <div className="admin-stat-icon">
        {icon}
      </div>

      <div>
        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>
      </div>

    </div>
  );
}

function AdminActivity({
  action,
  user,
  time,
}: {
  action: string;
  user: string;
  time: string;
}) {
  return (
    <div className="admin-activity-row">

      <div>
        <strong>
          {action}
        </strong>

        <span>
          By {user}
        </span>
      </div>

      <time>
        {time}
      </time>

    </div>
  );
}