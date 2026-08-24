import { formatLocalAuditTime } from '../utils/date';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Search,
  Shield,
  Users,
  LogOut,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  adminService,
  type AuditEntry,
} from "../services/adminService";

export function AdminAuditPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] =
    useState("All Actions");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [auditRecords, setAuditRecords] =
    useState<AuditEntry[]>([]);

  useEffect(() => {
    adminService
      .logs()
      .then(setAuditRecords)
      .catch((err: unknown) =>
        console.error("Failed to load audit logs", err)
      );
  }, []);

  const filteredAudit = useMemo(() => {
    const query = search.trim().toLowerCase();

    return auditRecords.filter((record) => {
      const matchesSearch =
        !query ||
        [
          record.id,
          record.user,
          record.role,
          record.action,
          record.caseId,
          record.details,
          record.timestamp,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesAction =
        actionFilter === "All Actions" ||
        record.action === actionFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        record.status === statusFilter;

      return (
        matchesSearch &&
        matchesAction &&
        matchesStatus
      );
    });
  }, [
    search,
    actionFilter,
    statusFilter,
    auditRecords,
  ]);

  const successCount = auditRecords.filter(
    (record) => record.status === "Success"
  ).length;


  const warningCount = auditRecords.filter(
    (record) => record.status === "Warning"
  ).length;

  const activityByDay = useMemo(() => {
    const days: Record<string, number> = {};
    auditRecords.forEach((record) => {
      const datePart = formatLocalAuditTime(record.timestamp).split(" ").slice(0, 3).join(" ");
      if (!datePart) return;
      days[datePart] = (days[datePart] || 0) + 1;
    });
    return Object.entries(days).slice(0, 7).reverse();
  }, [auditRecords]);

  const actionsDist = useMemo(() => {
    const dist: Record<string, number> = {};
    auditRecords.forEach((record) => {
      const act = record.action || "Unknown";
      dist[act] = (dist[act] || 0) + 1;
    });
    return Object.entries(dist)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [auditRecords]);

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-brand">

          <Shield size={26} />

          <div>
            <strong>BRAIN MRI</strong>
            <span>ADMIN PORTAL</span>
          </div>

        </div>

        <nav className="admin-navigation">

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/dashboard")
            }
          >
            <Activity size={18} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/users")
            }
          >
            <Users size={18} />
            <span>User Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item active"
          >
            <Shield size={18} />
            <span>Audit History</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/login", {
                replace: true,
              })
            }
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
              SYSTEM AUDIT
            </p>

            <h1>
              Audit History
            </h1>

            <p>
              Track uploads, predictions, reports,
              reviews and administrative actions.
            </p>

          </div>

        </header>

        {/* SUMMARY */}
        <section className="admin-stat-grid">

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <CheckCircle2 size={21} />
            </div>

            <div>
              <span>
                Successful Events
              </span>

              <strong>
                {successCount}
              </strong>
            </div>

          </div>


          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <AlertTriangle size={21} />
            </div>

            <div>
              <span>
                Warning Events
              </span>

              <strong>
                {warningCount}
              </strong>
            </div>

          </div>

        </section>

        {/* VISUAL ANALYTICS */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
          
          <div className="admin-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', color: 'var(--slate-800)', marginBottom: '16px', fontWeight: 600 }}>Action Distribution (Top 5)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
               {actionsDist.map(([action, count]) => {
                  const max = Math.max(...actionsDist.map(a => a[1]), 1);
                  const w = (count / max) * 100;
                  return (
                    <div key={action} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ width: '130px', fontSize: '12px', fontWeight: 600, color: 'var(--slate-600)' }}>{action}</span>
                      <div style={{ flex: 1, height: '14px', background: 'var(--slate-100)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${w}%`, height: '100%', background: 'var(--blue-600)', borderRadius: '4px', transition: 'width 0.5s ease-out' }} />
                      </div>
                      <span style={{ width: '30px', textAlign: 'right', fontSize: '12px', fontWeight: 600 }}>{count}</span>
                    </div>
                  );
               })}
               {actionsDist.length === 0 && <div style={{ fontSize: '13px', color: 'var(--slate-500)' }}>No data available</div>}
            </div>
          </div>

          <div className="admin-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '15px', color: 'var(--slate-800)', marginBottom: '16px', fontWeight: 600 }}>Activity Volume (Recent Days)</h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px', height: '120px', paddingBottom: '2px', borderBottom: '1px solid var(--slate-200)' }}>
               {activityByDay.map(([date, count]) => {
                  const max = Math.max(...activityByDay.map(a => a[1]), 1);
                  const h = Math.max((count / max) * 100, 5);
                  const shortDate = date.split(' ').slice(0, 2).join(' ');
                  return (
                    <div key={date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', height: '100%' }}>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--slate-700)' }}>{count}</span>
                      <div style={{ width: '100%', maxWidth: '32px', height: `${h}%`, background: 'var(--blue-600)', borderRadius: '4px 4px 0 0', transition: 'height 0.5s ease-out' }} />
                      <span style={{ fontSize: '10px', color: 'var(--slate-500)', whiteSpace: 'nowrap', marginTop: '4px' }}>{shortDate}</span>
                    </div>
                  );
               })}
               {activityByDay.length === 0 && <div style={{ fontSize: '13px', color: 'var(--slate-500)', margin: 'auto' }}>No data available</div>}
            </div>
          </div>

        </div>

        {/* FILTERS */}
        <section className="admin-panel">

          <div className="admin-user-toolbar">

            <div className="admin-search-box">

              <Search size={16} />

              <input
                type="search"
                placeholder="Search audit events..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <select
              value={actionFilter}
              onChange={(event) =>
                setActionFilter(event.target.value)
              }
              className="admin-filter-select"
            >
              <option>
                All Actions
              </option>

              <option>
                MRI Uploaded
              </option>

              <option>
                Prediction Generated
              </option>

              <option>
                Report Generated
              </option>

              <option>
                Clinician Review
              </option>

              <option>
                User Created
              </option>

              <option>
                User Status Changed
              </option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="admin-filter-select"
            >
              <option>
                All Status
              </option>

              <option>
                Success
              </option>

              <option>
                Pending
              </option>

              <option>
                Warning
              </option>
            </select>

          </div>

        </section>

        {/* AUDIT TABLE */}
        <section className="admin-panel">

          <div className="admin-panel-header">

            <div>

              <p className="section-label">
                SYSTEM EVENTS
              </p>

              <h2>
                Audit Records
              </h2>

            </div>

            <span className="admin-user-count">
              {filteredAudit.length} events
            </span>

          </div>

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Case ID</th>
                  <th>Details</th>
                  <th>Status</th>
                </tr>

              </thead>

              <tbody>

                {filteredAudit.map(
                  (record) => (

                    <tr key={record.id}>

                      <td>
                        {formatLocalAuditTime(record.timestamp)}
                      </td>

                      <td>
                        <strong>
                          {record.user}
                        </strong>
                      </td>

                      <td>
                        {record.role}
                      </td>

                      <td>
                        {record.action}
                      </td>

                      <td>
                        <strong>
                          {record.caseId}
                        </strong>
                      </td>

                      <td>
                        {record.details}
                      </td>

                      <td>

                        <span
                          className={`admin-status-badge ${record.status.toLowerCase()}`}
                        >
                          {record.status}
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

            {filteredAudit.length === 0 && (
              <div className="admin-empty">
                No audit events found.
              </div>
            )}

          </div>

        </section>

      </main>

    </div>
  );
}
