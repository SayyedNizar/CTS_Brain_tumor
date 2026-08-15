import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FileText,
  Search,
  Shield,
  Users,
} from "lucide-react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type AuditAction =
  | "MRI Uploaded"
  | "Prediction Generated"
  | "Report Generated"
  | "Clinician Review"
  | "User Created"
  | "User Status Changed";

type AuditStatus =
  | "Success"
  | "Pending"
  | "Warning";

type AuditRecord = {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: AuditAction;
  caseId: string;
  details: string;
  status: AuditStatus;
};

const auditRecords: AuditRecord[] = [
  {
    id: "AUD001",
    timestamp: "14 Aug 2026 10:35",
    user: "Dr. Arun Kumar",
    role: "Clinician",
    action: "MRI Uploaded",
    caseId: "MRI001",
    details: "patient_mri_001.png uploaded",
    status: "Success",
  },
  {
    id: "AUD002",
    timestamp: "14 Aug 2026 10:36",
    user: "AI Model v1.0",
    role: "System",
    action: "Prediction Generated",
    caseId: "MRI001",
    details: "Glioma detected with 94% confidence",
    status: "Success",
  },
  {
    id: "AUD003",
    timestamp: "14 Aug 2026 10:37",
    user: "AI Model v1.0",
    role: "System",
    action: "Report Generated",
    caseId: "MRI001",
    details: "AI-assisted report created",
    status: "Success",
  },
  {
    id: "AUD004",
    timestamp: "14 Aug 2026 10:40",
    user: "Dr. Priya Sharma",
    role: "Clinician",
    action: "Clinician Review",
    caseId: "MRI001",
    details: "Case submitted for final review",
    status: "Pending",
  },
  {
    id: "AUD005",
    timestamp: "14 Aug 2026 11:12",
    user: "Dr. Rahul Singh",
    role: "Clinician",
    action: "MRI Uploaded",
    caseId: "MRI002",
    details: "patient_mri_002.png uploaded",
    status: "Success",
  },
  {
    id: "AUD006",
    timestamp: "14 Aug 2026 11:15",
    user: "AI Model v1.0",
    role: "System",
    action: "Prediction Generated",
    caseId: "MRI002",
    details: "No Tumor Detected with 97% confidence",
    status: "Success",
  },
  {
    id: "AUD007",
    timestamp: "14 Aug 2026 11:30",
    user: "Admin",
    role: "Administrator",
    action: "User Status Changed",
    caseId: "-",
    details: "USR003 changed to Inactive",
    status: "Warning",
  },
  {
    id: "AUD008",
    timestamp: "14 Aug 2026 11:45",
    user: "Admin",
    role: "Administrator",
    action: "User Created",
    caseId: "-",
    details: "New clinician account created",
    status: "Success",
  },
];

export function AdminAuditPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] =
    useState("All Actions");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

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
  ]);

  const successCount = auditRecords.filter(
    (record) => record.status === "Success"
  ).length;

  const pendingCount = auditRecords.filter(
    (record) => record.status === "Pending"
  ).length;

  const warningCount = auditRecords.filter(
    (record) => record.status === "Warning"
  ).length;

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
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/cases")
            }
          >
            <FileText size={18} />
            <span>Case Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/reports")
            }
          >
            <FileText size={18} />
            <span>Reports</span>
          </button>

          <button
            type="button"
            className="admin-nav-item active"
          >
            <Shield size={18} />
            <span>Audit History</span>
          </button>

        </nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={() =>
            navigate("/admin/login", {
              replace: true,
            })
          }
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
              <Clock3 size={21} />
            </div>

            <div>
              <span>
                Pending Events
              </span>

              <strong>
                {pendingCount}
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
                        {record.timestamp}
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