import {
  Download,
  Eye,
  FileText,
  Search,
} from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

type ReportStatus =
  | "Generated"
  | "Pending Review";

type ReportPriority =
  | "Priority Review"
  | "Standard Review"
  | "Lower Priority";

type ReportRecord = {
  id: string;
  fileName: string;
  result: string;
  classification: string;
  confidence: number;
  priority: ReportPriority;
  date: string;
  status: ReportStatus;
};

const reportRecords: ReportRecord[] = [
  {
    id: "MRI001",
    fileName: "patient_mri_001.png",
    result: "Suspicious",
    classification: "Glioma",
    confidence: 94,
    priority: "Priority Review",
    date: "14 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI002",
    fileName: "patient_mri_002.png",
    result: "No Tumor Detected",
    classification: "Normal",
    confidence: 97,
    priority: "Standard Review",
    date: "13 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI003",
    fileName: "patient_mri_003.png",
    result: "Suspicious",
    classification: "Meningioma",
    confidence: 89,
    priority: "Priority Review",
    date: "13 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI004",
    fileName: "patient_mri_004.png",
    result: "No Tumor Detected",
    classification: "Normal",
    confidence: 96,
    priority: "Lower Priority",
    date: "12 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI005",
    fileName: "patient_mri_005.png",
    result: "Suspicious",
    classification: "Glioma",
    confidence: 72,
    priority: "Standard Review",
    date: "12 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI006",
    fileName: "patient_mri_006.png",
    result: "No Tumor Detected",
    classification: "Normal",
    confidence: 94,
    priority: "Standard Review",
    date: "11 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI007",
    fileName: "patient_mri_007.png",
    result: "Suspicious",
    classification: "Glioma",
    confidence: 85,
    priority: "Priority Review",
    date: "11 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI008",
    fileName: "patient_mri_008.png",
    result: "No Tumor Detected",
    classification: "Normal",
    confidence: 98,
    priority: "Lower Priority",
    date: "10 Aug 2026",
    status: "Generated",
  },
  {
    id: "MRI009",
    fileName: "patient_mri_009.png",
    result: "Uncertain",
    classification: "Uncertain",
    confidence: 64,
    priority: "Priority Review",
    date: "10 Aug 2026",
    status: "Pending Review",
  },
  {
    id: "MRI010",
    fileName: "patient_mri_010.png",
    result: "No Tumor Detected",
    classification: "Normal",
    confidence: 95,
    priority: "Standard Review",
    date: "09 Aug 2026",
    status: "Generated",
  },
];

export function ReportsPage() {
  const navigate = useNavigate();

  const [search, setSearch] =
    useState("");

  const filteredReports = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    if (!query) {
      return reportRecords;
    }

    return reportRecords.filter(
      (report) =>
        [
          report.id,
          report.fileName,
          report.result,
          report.classification,
          report.priority,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query)
    );
  }, [search]);

  const handleOpenReport = (
    caseId: string
  ) => {
    navigate(`/cases/${caseId}/report`);
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main reports-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>

            <p className="dashboard-eyebrow">
              REPORT MANAGEMENT
            </p>

            <h1>
              Reports
            </h1>

            <p className="reports-subtitle">
              View all analyzed MRI files and open
              their complete case reports.
            </p>

          </div>

        </header>

        {/* SEARCH */}
        <section className="reports-toolbar">

          <div className="reports-search">

            <Search size={16} />

            <input
              type="search"
              placeholder="Search Case ID or file name..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="reports-count">
            {filteredReports.length}{" "}
            {filteredReports.length === 1
              ? "report"
              : "reports"}
          </div>

        </section>

        {/* REPORT LIST */}
        <section className="reports-panel">

          <div className="reports-panel-header">

            <div>

              <p className="section-label">
                GENERATED REPORTS
              </p>

              <h2>
                MRI Report Files
              </h2>

            </div>

            <FileText size={21} />

          </div>

          <div className="reports-table-wrapper">

            <table className="reports-table">

              <thead>

                <tr>
                  <th>Case ID</th>
                  <th>File</th>
                  <th>Result</th>
                  <th>Classification</th>
                  <th>Confidence</th>
                  <th>Priority</th>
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

                        <button
                          type="button"
                          className="report-file-link"
                          onClick={() =>
                            handleOpenReport(
                              report.id
                            )
                          }
                        >
                          {report.fileName}
                        </button>

                      </td>

                      <td>
                        {report.result}
                      </td>

                      <td>
                        {report.classification}
                      </td>

                      <td>
                        {report.confidence}%
                      </td>

                      <td>

                        <span
                          className={`report-priority ${getPriorityClass(
                            report.priority
                          )}`}
                        >
                          {report.priority}
                        </span>

                      </td>

                      <td>
                        {report.date}
                      </td>

                      <td>

                        <div className="report-row-actions">

                          <button
                            type="button"
                            className="report-view-action"
                            onClick={() =>
                              handleOpenReport(
                                report.id
                              )
                            }
                          >
                            <Eye size={14} />
                            View
                          </button>

                          <button
                            type="button"
                            className="report-download-action"
                            onClick={() =>
                              handleOpenReport(
                                report.id
                              )
                            }
                          >
                            <Download size={14} />
                            Open
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

            {filteredReports.length === 0 && (
              <div className="reports-empty">
                No reports found.
              </div>
            )}

          </div>

        </section>

        {/* NOTICE */}
        <section className="reports-notice">

          <FileText size={18} />

          <div>

            <strong>
              Report traceability
            </strong>

            <p>
              Each MRI file is linked to its own
              case-specific report.
            </p>

          </div>

        </section>

      </main>

    </div>
  );
}

function getPriorityClass(
  priority: ReportPriority
): string {
  switch (priority) {

    case "Priority Review":
      return "priority-review";

    case "Standard Review":
      return "standard-review";

    case "Lower Priority":
      return "lower-priority";

    default:
      return "";
  }
}