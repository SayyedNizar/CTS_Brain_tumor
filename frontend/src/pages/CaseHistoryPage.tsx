import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Eye,
  Filter,
  Search,
} from "lucide-react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

type CaseResult =
  | "Glioma"
  | "Meningioma"
  | "No Tumor Detected"
  | "Uncertain";

type CasePriority =
  | "Priority Review"
  | "Standard Review"
  | "Lower Priority";

type HistoryCase = {
  id: string;
  result: CaseResult;
  confidence: number;
  priority: CasePriority;
  date: string;
};

const historyCases: HistoryCase[] = [
  {
    id: "MRI001",
    result: "Glioma",
    confidence: 94,
    priority: "Priority Review",
    date: "14 Aug 2026",
  },
  {
    id: "MRI002",
    result: "No Tumor Detected",
    confidence: 97,
    priority: "Standard Review",
    date: "13 Aug 2026",
  },
  {
    id: "MRI003",
    result: "Meningioma",
    confidence: 89,
    priority: "Priority Review",
    date: "13 Aug 2026",
  },
  {
    id: "MRI004",
    result: "No Tumor Detected",
    confidence: 96,
    priority: "Lower Priority",
    date: "12 Aug 2026",
  },
  {
    id: "MRI005",
    result: "Glioma",
    confidence: 72,
    priority: "Priority Review",
    date: "12 Aug 2026",
  },
  {
    id: "MRI006",
    result: "No Tumor Detected",
    confidence: 94,
    priority: "Standard Review",
    date: "11 Aug 2026",
  },
  {
    id: "MRI007",
    result: "Glioma",
    confidence: 85,
    priority: "Priority Review",
    date: "11 Aug 2026",
  },
  {
    id: "MRI008",
    result: "No Tumor Detected",
    confidence: 98,
    priority: "Lower Priority",
    date: "10 Aug 2026",
  },
  {
    id: "MRI009",
    result: "Uncertain",
    confidence: 64,
    priority: "Priority Review",
    date: "10 Aug 2026",
  },
  {
    id: "MRI010",
    result: "No Tumor Detected",
    confidence: 95,
    priority: "Standard Review",
    date: "09 Aug 2026",
  },
  {
    id: "MRI011",
    result: "Glioma",
    confidence: 90,
    priority: "Standard Review",
    date: "09 Aug 2026",
  },
  {
    id: "MRI012",
    result: "No Tumor Detected",
    confidence: 97,
    priority: "Lower Priority",
    date: "08 Aug 2026",
  },
];

export function CaseHistoryPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] =
    useState("All Results");
  const [priorityFilter, setPriorityFilter] =
    useState("All Priority");
  const [dateFilter, setDateFilter] =
    useState("All Dates");

  const filteredCases = useMemo(() => {
    return historyCases.filter((item) => {
      const matchesSearch =
        item.id
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesResult =
        resultFilter === "All Results" ||
        item.result === resultFilter;

      const matchesPriority =
        priorityFilter === "All Priority" ||
        item.priority === priorityFilter;

      const matchesDate =
        dateFilter === "All Dates" ||
        (dateFilter === "Recent" &&
          [
            "14 Aug 2026",
            "13 Aug 2026",
            "12 Aug 2026",
          ].includes(item.date));

      return (
        matchesSearch &&
        matchesResult &&
        matchesPriority &&
        matchesDate
      );
    });
  }, [
    search,
    resultFilter,
    priorityFilter,
    dateFilter,
  ]);

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN */}
      <main className="dashboard-main history-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>

            <p className="dashboard-eyebrow">
              CASE MANAGEMENT
            </p>

            <h1>
              Case History
            </h1>

          </div>
        </header>

        {/* FILTER BAR */}
        <section className="history-filter-panel">

          <div className="history-search">

            <Search size={16} />

            <input
              type="text"
              placeholder="Search Case ID..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="history-select-wrapper">

            <Filter size={14} />

            <select
              value={resultFilter}
              onChange={(event) =>
                setResultFilter(event.target.value)
              }
            >
              <option>
                All Results
              </option>

              <option>
                Glioma
              </option>

              <option>
                Meningioma
              </option>

              <option>
                No Tumor Detected
              </option>

              <option>
                Uncertain
              </option>
            </select>

          </div>

          <div className="history-select-wrapper">

            <AlertTriangle size={14} />

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value)
              }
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

          <div className="history-select-wrapper">

            <CalendarDays size={14} />

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(event.target.value)
              }
            >
              <option>
                All Dates
              </option>

              <option>
                Recent
              </option>
            </select>

          </div>

        </section>

        {/* TABLE */}
        <section className="history-panel">

          <div className="history-panel-header">

            <div>

              <p className="section-label">
                CASE RECORDS
              </p>

              <h2>
                Previous MRI Cases
              </h2>

            </div>

            <span className="history-count">
              {filteredCases.length} cases
            </span>

          </div>

          <div className="history-table-wrapper">

            <table className="history-table">

              <thead>

                <tr>
                  <th>Case ID</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Priority</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {filteredCases.length > 0 ? (
                  filteredCases.map((item) => (

                    <tr key={item.id}>

                      <td>
                        <strong>
                          {item.id}
                        </strong>
                      </td>

                      <td>
                        <HistoryResultBadge
                          result={item.result}
                        />
                      </td>

                      <td>
                        <span className="history-confidence">
                          {item.confidence}%
                        </span>
                      </td>

                      <td>
                        <HistoryPriorityBadge
                          priority={item.priority}
                        />
                      </td>

                      <td>
                        {item.date}
                      </td>

                      <td>

                        <button
                          type="button"
                          className="history-view-button"
                          onClick={() =>
                            navigate(
                              `/cases/${item.id}/report`
                            )
                          }
                        >
                          <Eye size={14} />
                          View
                        </button>

                      </td>

                    </tr>

                  ))
                ) : (

                  <tr>

                    <td
                      colSpan={6}
                      className="history-empty-cell"
                    >
                      No cases match the current filters.
                    </td>

                  </tr>

                )}

              </tbody>

            </table>

          </div>

          {/* FOOTER */}
          <div className="history-footer">

            <span>
              Showing {filteredCases.length} of{" "}
              {historyCases.length} cases
            </span>

            <div className="pagination">

              <button
                type="button"
                disabled
              >
                Previous
              </button>

              <button
                type="button"
                className="active-page"
              >
                1
              </button>

              <button
                type="button"
              >
                2
              </button>

              <button
                type="button"
              >
                Next
              </button>

            </div>

          </div>

        </section>

        {/* TRACEABILITY NOTICE */}
        <div className="history-notice">

          <div className="history-notice-icon">
            <CheckCircle2 size={19} />
          </div>

          <div>

            <strong>
              Case traceability
            </strong>

            <p>
              Historical records provide continuity across
              screening, analysis, reports and clinician review.
            </p>

          </div>

        </div>

      </main>

    </div>
  );
}

function HistoryResultBadge({
  result,
}: {
  result: CaseResult;
}) {
  if (result === "No Tumor Detected") {
    return (
      <span className="history-result safe">
        <CheckCircle2 size={12} />
        No Tumor Detected
      </span>
    );
  }

  if (result === "Uncertain") {
    return (
      <span className="history-result uncertain">
        <AlertTriangle size={12} />
        Uncertain
      </span>
    );
  }

  return (
    <span className="history-result suspicious">
      <AlertTriangle size={12} />
      {result}
    </span>
  );
}

function HistoryPriorityBadge({
  priority,
}: {
  priority: CasePriority;
}) {
  const variant =
    priority === "Priority Review"
      ? "priority"
      : priority === "Standard Review"
        ? "standard"
        : "lower";

  return (
    <span
      className={`history-priority ${variant}`}
    >
      {priority}
    </span>
  );
}