import {
  Activity,
  ClipboardList,
  FileText,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

export function AdminDashboardPage() {
  const navigate = useNavigate();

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
            onClick={() => navigate("/admin/cases")}
          >
            <ClipboardList size={18} />
            <span>Case Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/reports")}
          >
            <FileText size={18} />
            <span>Reports</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() => navigate("/admin/audit")}
          >
            <ShieldCheck size={18} />
            <span>Audit History</span>
          </button>

        </nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={() => {
            navigate("/admin/login", {
              replace: true,
            });
          }}
        >
          Logout
        </button>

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
            value="42"
            icon={<Users size={21} />}
          />

          <AdminStatCard
            title="MRI Cases"
            value="128"
            icon={<ClipboardList size={21} />}
          />

          <AdminStatCard
            title="Reports Generated"
            value="96"
            icon={<FileText size={21} />}
          />

          <AdminStatCard
            title="Audit Events"
            value="531"
            icon={<ShieldCheck size={21} />}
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
                31
              </span>

              <p>
                Currently active clinical accounts
              </p>

            </div>

            <div className="admin-overview-card">

              <strong>
                Pending Reviews
              </strong>

              <span>
                27
              </span>

              <p>
                Cases waiting for clinician review
              </p>

            </div>

            <div className="admin-overview-card">

              <strong>
                Priority Cases
              </strong>

              <span>
                14
              </span>

              <p>
                Cases requiring priority workflow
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

            <AdminActivity
              action="MRI001 report generated"
              user="AI Model"
              time="2 minutes ago"
            />

            <AdminActivity
              action="MRI002 uploaded"
              user="Dr. Kumar"
              time="8 minutes ago"
            />

            <AdminActivity
              action="Clinician review completed"
              user="Dr. Priya"
              time="15 minutes ago"
            />

            <AdminActivity
              action="New clinician account created"
              user="Admin"
              time="32 minutes ago"
            />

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