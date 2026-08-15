import {
  Activity,
  AlertTriangle,
  Eye,
  FileText,
  Search,
  Shield,
  Users,
} from "lucide-react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type CaseResult =
  | "Glioma"
  | "Meningioma"
  | "No Tumor Detected"
  | "Uncertain";

type CasePriority =
  | "Priority Review"
  | "Standard Review"
  | "Lower Priority";

type CaseStatus =
  | "Pending Review"
  | "Reviewed"
  | "Processing";

type AdminCase = {
  id: string;
  fileName: string;
  result: CaseResult;
  confidence: number;
  priority: CasePriority;
  status: CaseStatus;
  uploadedBy: string;
  date: string;
};

const initialCases: AdminCase[] = [
  {
    id: "MRI001",
    fileName: "patient_mri_001.png",
    result: "Glioma",
    confidence: 94,
    priority: "Priority Review",
    status: "Reviewed",
    uploadedBy: "Dr. Arun Kumar",
    date: "14 Aug 2026",
  },
  {
    id: "MRI002",
    fileName: "patient_mri_002.png",
    result: "No Tumor Detected",
    confidence: 97,
    priority: "Standard Review",
    status: "Pending Review",
    uploadedBy: "Dr. Priya Sharma",
    date: "13 Aug 2026",
  },
  {
    id: "MRI003",
    fileName: "patient_mri_003.png",
    result: "Meningioma",
    confidence: 89,
    priority: "Priority Review",
    status: "Pending Review",
    uploadedBy: "Dr. Rahul Singh",
    date: "13 Aug 2026",
  },
  {
    id: "MRI004",
    fileName: "patient_mri_004.png",
    result: "No Tumor Detected",
    confidence: 96,
    priority: "Lower Priority",
    status: "Reviewed",
    uploadedBy: "Dr. Meena Rao",
    date: "12 Aug 2026",
  },
  {
    id: "MRI005",
    fileName: "patient_mri_005.png",
    result: "Glioma",
    confidence: 72,
    priority: "Standard Review",
    status: "Pending Review",
    uploadedBy: "Dr. Arun Kumar",
    date: "12 Aug 2026",
  },
  {
    id: "MRI006",
    fileName: "patient_mri_006.png",
    result: "No Tumor Detected",
    confidence: 94,
    priority: "Standard Review",
    status: "Reviewed",
    uploadedBy: "Dr. Priya Sharma",
    date: "11 Aug 2026",
  },
  {
    id: "MRI007",
    fileName: "patient_mri_007.png",
    result: "Glioma",
    confidence: 85,
    priority: "Priority Review",
    status: "Pending Review",
    uploadedBy: "Dr. Rahul Singh",
    date: "11 Aug 2026",
  },
  {
    id: "MRI008",
    fileName: "patient_mri_008.png",
    result: "No Tumor Detected",
    confidence: 98,
    priority: "Lower Priority",
    status: "Reviewed",
    uploadedBy: "Dr. Meena Rao",
    date: "10 Aug 2026",
  },
  {
    id: "MRI009",
    fileName: "patient_mri_009.png",
    result: "Uncertain",
    confidence: 64,
    priority: "Priority Review",
    status: "Processing",
    uploadedBy: "Dr. Arun Kumar",
    date: "10 Aug 2026",
  },
  {
    id: "MRI010",
    fileName: "patient_mri_010.png",
    result: "No Tumor Detected",
    confidence: 95,
    priority: "Standard Review",
    status: "Reviewed",
    uploadedBy: "Dr. Priya Sharma",
    date: "09 Aug 2026",
  },
];

export function AdminCasesPage() {
  const navigate = useNavigate();

  const [cases] =
    useState<AdminCase[]>(initialCases);

  const [search, setSearch] =
    useState("");

  const [priorityFilter, setPriorityFilter] =
    useState("All Priority");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const filteredCases = useMemo(() => {
    const query = search.trim().toLowerCase();

    return cases.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.id,
          item.fileName,
          item.result,
          item.uploadedBy,
          item.priority,
          item.status,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesPriority =
        priorityFilter === "All Priority" ||
        item.priority === priorityFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        item.status === statusFilter;

      return (
        matchesSearch &&
        matchesPriority &&
        matchesStatus
      );
    });
  }, [
    cases,
    search,
    priorityFilter,
    statusFilter,
  ]);

  const priorityCases = cases.filter(
    (item) =>
      item.priority === "Priority Review"
  ).length;

  const pendingCases = cases.filter(
    (item) =>
      item.status === "Pending Review"
  ).length;

  const reviewedCases = cases.filter(
    (item) =>
      item.status === "Reviewed"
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
            className="admin-nav-item active"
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
              CASE ADMINISTRATION
            </p>

            <h1>
              Case Management
            </h1>

            <p>
              Monitor and manage all MRI cases processed
              through the clinical workflow.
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
                Total Cases
              </span>

              <strong>
                {cases.length}
              </strong>

            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <AlertTriangle size={21} />
            </div>

            <div>

              <span>
                Priority Cases
              </span>

              <strong>
                {priorityCases}
              </strong>

            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Activity size={21} />
            </div>

            <div>

              <span>
                Pending Review
              </span>

              <strong>
                {pendingCases}
              </strong>

            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Users size={21} />
            </div>

            <div>

              <span>
                Reviewed
              </span>

              <strong>
                {reviewedCases}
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
                placeholder="Search case ID, file or clinician..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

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
                Pending Review
              </option>

              <option>
                Reviewed
              </option>

              <option>
                Processing
              </option>
            </select>

          </div>

        </section>

        {/* CASE TABLE */}
        <section className="admin-panel">

          <div className="admin-panel-header">

            <div>

              <p className="section-label">
                MRI CASE RECORDS
              </p>

              <h2>
                All Cases
              </h2>

            </div>

            <span className="admin-user-count">
              {filteredCases.length} cases
            </span>

          </div>

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>

                <tr>
                  <th>Case ID</th>
                  <th>File</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Uploaded By</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>

              </thead>

              <tbody>

                {filteredCases.map(
                  (item) => (

                    <tr key={item.id}>

                      <td>
                        <strong>
                          {item.id}
                        </strong>
                      </td>

                      <td>
                        {item.fileName}
                      </td>

                      <td>
                        {item.result}
                      </td>

                      <td>
                        {item.confidence}%
                      </td>

                      <td>

                        <span
                          className={`admin-case-priority ${getPriorityClass(
                            item.priority
                          )}`}
                        >
                          {item.priority}
                        </span>

                      </td>

                      <td>

                        <span
                          className={`admin-status-badge ${getStatusClass(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>

                      </td>

                      <td>
                        {item.uploadedBy}
                      </td>

                      <td>
                        {item.date}
                      </td>

                      <td>

                        <div className="admin-action-group">

                          <button
                            type="button"
                            className="admin-action-button"
                            onClick={() =>
                              navigate(
                                `/cases/${item.id}`
                              )
                            }
                          >
                            <Eye size={13} />
                            Case
                          </button>

                          <button
                            type="button"
                            className="admin-action-button secondary"
                            onClick={() =>
                              navigate(
                                `/cases/${item.id}/report`
                              )
                            }
                          >
                            <FileText size={13} />
                            Report
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

            {filteredCases.length === 0 && (
              <div className="admin-empty">
                No cases found.
              </div>
            )}

          </div>

        </section>

      </main>
    </div>
  );
}

function getPriorityClass(
  priority: CasePriority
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

function getStatusClass(
  status: CaseStatus
): string {
  switch (status) {
    case "Reviewed":
      return "active";

    case "Pending Review":
      return "pending";

    case "Processing":
      return "warning";

    default:
      return "";
  }
}