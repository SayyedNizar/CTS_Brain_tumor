import {
  Activity,
  Eye,
  FileText,
  Search,
  Shield,
  Users,
} from "lucide-react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type AdminReportStatus =
  | "Generated"
  | "Pending Review"
  | "Reviewed";

type AdminReportPriority =
  | "Priority Review"
  | "Standard Review"
  | "Lower Priority";

type AdminReport = {
  id: string;
  fileName: string;
  classification: string;
  confidence: number;
  priority: AdminReportPriority;
  status: AdminReportStatus;
  uploadedBy: string;
  date: string;
};

const reportRecords: AdminReport[] = [
  {
    id: "MRI001",
    fileName: "patient_mri_001.png",
    classification: "Glioma",
    confidence: 94,
    priority: "Priority Review",
    status: "Reviewed",
    uploadedBy: "Dr. Arun Kumar",
    date: "14 Aug 2026",
  },
  {
    id: "MRI002",
    fileName: "patient_mri_002.png",
    classification: "Normal",
    confidence: 97,
    priority: "Standard Review",
    status: "Pending Review",
    uploadedBy: "Dr. Priya Sharma",
    date: "13 Aug 2026",
  },
  {
    id: "MRI003",
    fileName: "patient_mri_003.png",
    classification: "Meningioma",
    confidence: 89,
    priority: "Priority Review",
    status: "Generated",
    uploadedBy: "Dr. Rahul Singh",
    date: "13 Aug 2026",
  },
  {
    id: "MRI004",
    fileName: "patient_mri_004.png",
    classification: "Normal",
    confidence: 96,
    priority: "Lower Priority",
    status: "Reviewed",
    uploadedBy: "Dr. Meena Rao",
    date: "12 Aug 2026",
  },
  {
    id: "MRI005",
    fileName: "patient_mri_005.png",
    classification: "Glioma",
    confidence: 72,
    priority: "Standard Review",
    status: "Pending Review",
    uploadedBy: "Dr. Arun Kumar",
    date: "12 Aug 2026",
  },
  {
    id: "MRI006",
    fileName: "patient_mri_006.png",
    classification: "Normal",
    confidence: 94,
    priority: "Standard Review",
    status: "Reviewed",
    uploadedBy: "Dr. Priya Sharma",
    date: "11 Aug 2026",
  },
  {
    id: "MRI007",
    fileName: "patient_mri_007.png",
    classification: "Glioma",
    confidence: 85,
    priority: "Priority Review",
    status: "Pending Review",
    uploadedBy: "Dr. Rahul Singh",
    date: "11 Aug 2026",
  },
  {
    id: "MRI008",
    fileName: "patient_mri_008.png",
    classification: "Normal",
    confidence: 98,
    priority: "Lower Priority",
    status: "Reviewed",
    uploadedBy: "Dr. Meena Rao",
    date: "10 Aug 2026",
  },
  {
    id: "MRI009",
    fileName: "patient_mri_009.png",
    classification: "Uncertain",
    confidence: 64,
    priority: "Priority Review",
    status: "Pending Review",
    uploadedBy: "Dr. Arun Kumar",
    date: "10 Aug 2026",
  },
  {
    id: "MRI010",
    fileName: "patient_mri_010.png",
    classification: "Normal",
    confidence: 95,
    priority: "Standard Review",
    status: "Generated",
    uploadedBy: "Dr. Priya Sharma",
    date: "09 Aug 2026",
  },
];

export function AdminReportsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const [priorityFilter, setPriorityFilter] =
    useState("All Priority");

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reportRecords.filter((report) => {
      const matchesSearch =
        !query ||
        [
          report.id,
          report.fileName,
          report.classification,
          report.uploadedBy,
          report.priority,
          report.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All Status" ||
        report.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All Priority" ||
        report.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [
    search,
    statusFilter,
    priorityFilter,
  ]);

  const generatedCount =
    reportRecords.filter(
      (report) =>
        report.status === "Generated"
    ).length;

  const reviewedCount =
    reportRecords.filter(
      (report) =>
        report.status === "Reviewed"
    ).length;

  const pendingCount =
    reportRecords.filter(
      (report) =>
        report.status === "Pending Review"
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
            className="admin-nav-item active"
          >
            <FileText size={18} />
            <span>Reports</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/audit")
            }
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
              REPORT ADMINISTRATION
            </p>

            <h1>
              Reports
            </h1>

            <p>
              Monitor generated MRI reports, review
              status and case traceability.
            </p>

          </div>

        </header>

        {/* SUMMARY */}
        <section className="admin-stat-grid">

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <FileText size={21} />
            </div>

            <div>
              <span>
                Total Reports
              </span>

              <strong>
                {reportRecords.length}
              </strong>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Activity size={21} />
            </div>

            <div>
              <span>
                Generated
              </span>

              <strong>
                {generatedCount}
              </strong>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Shield size={21} />
            </div>

            <div>
              <span>
                Reviewed
              </span>

              <strong>
                {reviewedCount}
              </strong>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Users size={21} />
            </div>

            <div>
              <span>
                Pending Review
              </span>

              <strong>
                {pendingCount}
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
                placeholder="Search case, file or clinician..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="admin-filter-select"
            >
              <option>
                All Status
              </option>

              <option>
                Generated
              </option>

              <option>
                Pending Review
              </option>

              <option>
                Reviewed
              </option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(
                  event.target.value
                )
              }
              className="admin-filter-select"
            >
              <option>
                All Priority
              </option>

              <option>
                Priority Review
              </option>

              <option>
                Standard Review
              </option>

              <option>
                Lower Priority
              </option>
            </select>

          </div>

        </section>

        {/* REPORT TABLE */}
        <section className="admin-panel">

          <div className="admin-panel-header">

            <div>

              <p className="section-label">
                GENERATED MRI REPORTS
              </p>

              <h2>
                Report Records
              </h2>

            </div>

            <span className="admin-user-count">
              {filteredReports.length} reports
            </span>

          </div>

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>
                  <th>Case ID</th>
                  <th>File</th>
                  <th>Classification</th>
                  <th>Confidence</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Uploaded By</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>

              </thead>

              <tbody>

                {filteredReports.map(
                  (report) => (

                    <tr key={report.id}>

                      <td>
                        <strong>
                          {report.id}
                        </strong>
                      </td>

                      <td>
                        {report.fileName}
                      </td>

                      <td>
                        {report.classification}
                      </td>

                      <td>
                        {report.confidence}%
                      </td>

                      <td>

                        <span
                          className={`admin-case-priority ${getPriorityClass(
                            report.priority
                          )}`}
                        >
                          {report.priority}
                        </span>

                      </td>

                      <td>

                        <span
                          className={`admin-status-badge ${getReportStatusClass(
                            report.status
                          )}`}
                        >
                          {report.status}
                        </span>

                      </td>

                      <td>
                        {report.uploadedBy}
                      </td>

                      <td>
                        {report.date}
                      </td>

                      <td>

                        <div className="admin-action-group">

                          <button
                            type="button"
                            className="admin-action-button secondary"
                            onClick={() =>
                              navigate(
                                `/cases/${report.id}/report`
                              )
                            }
                          >
                            <Eye size={13} />
                            View
                          </button>

                          <button
                            type="button"
                            className="admin-action-button"
                            onClick={() =>
                              navigate(
                                `/cases/${report.id}`
                              )
                            }
                          >
                            <FileText size={13} />
                            Case
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

            {filteredReports.length === 0 && (
              <div className="admin-empty">
                No reports found.
              </div>
            )}

          </div>

        </section>

      </main>
    </div>
  );
}

function getPriorityClass(
  priority: AdminReportPriority
): string {
  switch (priority) {
    case "Priority Review":
      return "priority";

    case "Standard Review":
      return "standard";

    case "Lower Priority":
      return "lower";

    default:
      return "";
  }
}

function getReportStatusClass(
  status: AdminReportStatus
): string {
  switch (status) {
    case "Generated":
      return "generated";

    case "Reviewed":
      return "active";

    case "Pending Review":
      return "pending";

    default:
      return "";
  }
}