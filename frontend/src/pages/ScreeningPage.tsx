import { Sidebar } from "../components/layout/Sidebar";

import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  HelpCircle,
} from "lucide-react";

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

type ResultType =
  | "Suspicious"
  | "No Tumor Detected"
  | "Uncertain";

type ScreeningCase = {
  id: string;
  result: ResultType;
  confidence: number;
};

const screeningCases: ScreeningCase[] = [
  {
    id: "MRI001",
    result: "Suspicious",
    confidence: 92,
  },
  {
    id: "MRI002",
    result: "No Tumor Detected",
    confidence: 97,
  },
  {
    id: "MRI003",
    result: "Uncertain",
    confidence: 61,
  },
  {
    id: "MRI004",
    result: "No Tumor Detected",
    confidence: 96,
  },
  {
    id: "MRI005",
    result: "Suspicious",
    confidence: 88,
  },
  {
    id: "MRI006",
    result: "No Tumor Detected",
    confidence: 94,
  },
  {
    id: "MRI007",
    result: "Suspicious",
    confidence: 85,
  },
  {
    id: "MRI008",
    result: "No Tumor Detected",
    confidence: 98,
  },
  {
    id: "MRI009",
    result: "Uncertain",
    confidence: 64,
  },
  {
    id: "MRI010",
    result: "No Tumor Detected",
    confidence: 95,
  },
  {
    id: "MRI011",
    result: "Suspicious",
    confidence: 90,
  },
  {
    id: "MRI012",
    result: "No Tumor Detected",
    confidence: 97,
  },
  {
    id: "MRI013",
    result: "No Tumor Detected",
    confidence: 93,
  },
  {
    id: "MRI014",
    result: "Suspicious",
    confidence: 89,
  },
  {
    id: "MRI015",
    result: "No Tumor Detected",
    confidence: 96,
  },
  {
    id: "MRI016",
    result: "Suspicious",
    confidence: 87,
  },
  {
    id: "MRI017",
    result: "No Tumor Detected",
    confidence: 99,
  },
  {
    id: "MRI018",
    result: "No Tumor Detected",
    confidence: 95,
  },
  {
    id: "MRI019",
    result: "Suspicious",
    confidence: 91,
  },
  {
    id: "MRI020",
    result: "No Tumor Detected",
    confidence: 97,
  },
];

export function ScreeningPage() {
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] =
    useState<"All" | ResultType>("All");

  const filteredCases = useMemo(() => {
    if (activeFilter === "All") {
      return screeningCases;
    }

    return screeningCases.filter(
      (item) => item.result === activeFilter
    );
  }, [activeFilter]);

  const suspiciousCount = screeningCases.filter(
    (item) => item.result === "Suspicious"
  ).length;

  const noTumorCount = screeningCases.filter(
    (item) => item.result === "No Tumor Detected"
  ).length;

  const uncertainCount = screeningCases.filter(
    (item) => item.result === "Uncertain"
  ).length;

  return (
    <div className="dashboard-layout">

      {/* REUSABLE SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="dashboard-main screening-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>
            <p className="dashboard-eyebrow">
              AI-ASSISTED SCREENING
            </p>

            <h1>
              Screening Results
            </h1>
          </div>

        </header>

        {/* FILTER TABS */}
        <section className="screening-filters">

          <FilterButton
            label="All"
            count={screeningCases.length}
            active={activeFilter === "All"}
            onClick={() => setActiveFilter("All")}
          />

          <FilterButton
            label="Suspicious"
            count={suspiciousCount}
            active={activeFilter === "Suspicious"}
            onClick={() =>
              setActiveFilter("Suspicious")
            }
            variant="suspicious"
          />

          <FilterButton
            label="No Tumor"
            count={noTumorCount}
            active={
              activeFilter === "No Tumor Detected"
            }
            onClick={() =>
              setActiveFilter("No Tumor Detected")
            }
            variant="safe"
          />

          <FilterButton
            label="Uncertain"
            count={uncertainCount}
            active={activeFilter === "Uncertain"}
            onClick={() =>
              setActiveFilter("Uncertain")
            }
            variant="uncertain"
          />

        </section>

        {/* SUMMARY CARDS */}
        <section className="screening-summary">

          <SummaryCard
            title="Total Cases"
            value={screeningCases.length}
            className="blue"
          />

          <SummaryCard
            title="Suspicious"
            value={suspiciousCount}
            className="orange"
          />

          <SummaryCard
            title="No Tumor Detected"
            value={noTumorCount}
            className="green"
          />

          <SummaryCard
            title="Uncertain"
            value={uncertainCount}
            className="purple"
          />

        </section>

        {/* RESULTS TABLE */}
        <section className="screening-panel">

          <div className="screening-panel-header">

            <div>
              <p className="section-label">
                AI SCREENING OUTPUT
              </p>

              <h2>
                MRI Screening Cases
              </h2>
            </div>

            <div className="screening-info">
              <HelpCircle size={15} />

              <span>
                AI output requires clinician review
              </span>
            </div>

          </div>

          <div className="screening-table-wrapper">

            <table className="screening-table">

              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Screening Result</th>
                  <th>Confidence</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCases.map((item) => (

                  <tr key={item.id}>

                    <td>
                      <strong>
                        {item.id}
                      </strong>
                    </td>

                    <td>
                      <ResultBadge
                        result={item.result}
                      />
                    </td>

                    <td>

                      <div className="confidence-cell">

                        <div className="confidence-bar">

                          <div
                            className={`confidence-fill ${
                              item.confidence >= 90
                                ? "high"
                                : item.confidence >= 75
                                ? "medium"
                                : "low"
                            }`}
                            style={{
                              width: `${item.confidence}%`,
                            }}
                          />

                        </div>

                        <strong>
                          {item.confidence}%
                        </strong>

                      </div>

                    </td>

                    <td>

                      <button
                        type="button"
                        className="screening-view-button"
                        onClick={() =>
                          navigate(
                            `/cases/${item.id}`
                          )
                        }
                      >
                        <Eye size={14} />
                        View
                      </button>

                    </td>

                  </tr>

                ))}
              </tbody>

            </table>

          </div>

          {/* QUEUE NOTICE */}
          <div className="screening-queue-notice">

            <div className="queue-notice-icon">
              <AlertTriangle size={19} />
            </div>

            <div>

              <strong>
                Suspicious / Uncertain cases
              </strong>

              <p>
                These cases will proceed to detailed AI
                analysis and clinician review.
              </p>

            </div>

          </div>

          <div className="screening-queue-safe">

            <CheckCircle2 size={18} />

            <span>
              No Tumor Detected cases go to the
              No-Tumor Queue.
            </span>

          </div>

        </section>

      </main>

    </div>
  );
}

function FilterButton({
  label,
  count,
  active,
  onClick,
  variant = "",
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  variant?: string;
}) {
  return (
    <button
      type="button"
      className={`screening-filter ${
        active ? "active" : ""
      } ${variant}`}
      onClick={onClick}
    >
      {label}

      <span>
        {count}
      </span>
    </button>
  );
}

function SummaryCard({
  title,
  value,
  className,
}: {
  title: string;
  value: number;
  className: string;
}) {
  return (
    <div
      className={`screening-summary-card ${className}`}
    >
      <span>
        {title}
      </span>

      <strong>
        {value}
      </strong>
    </div>
  );
}

function ResultBadge({
  result,
}: {
  result: ResultType;
}) {
  if (result === "Suspicious") {
    return (
      <span className="result-badge suspicious">
        <AlertTriangle size={13} />
        Suspicious
      </span>
    );
  }

  if (result === "Uncertain") {
    return (
      <span className="result-badge uncertain">
        <HelpCircle size={13} />
        Uncertain
      </span>
    );
  }

  return (
    <span className="result-badge safe">
      <CheckCircle2 size={13} />
      No Tumor Detected
    </span>
  );
}