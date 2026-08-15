import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

type PriorityType =
  | "Priority Review"
  | "Standard Review"
  | "Lower Priority";

const priorityCases = [
  {
    id: "MRI001",
    result: "Glioma",
    confidence: 72,
    imageQuality: "Fair",
    priority: "Priority Review" as PriorityType,
  },
  {
    id: "MRI003",
    result: "Meningioma",
    confidence: 89,
    imageQuality: "Good",
    priority: "Priority Review" as PriorityType,
  },
  {
    id: "MRI005",
    result: "Glioma",
    confidence: 68,
    imageQuality: "Fair",
    priority: "Priority Review" as PriorityType,
  },
  {
    id: "MRI007",
    result: "Suspicious",
    confidence: 76,
    imageQuality: "Fair",
    priority: "Priority Review" as PriorityType,
  },
  {
    id: "MRI011",
    result: "Glioma",
    confidence: 90,
    imageQuality: "Good",
    priority: "Standard Review" as PriorityType,
  },
  {
    id: "MRI014",
    result: "Suspicious",
    confidence: 84,
    imageQuality: "Good",
    priority: "Standard Review" as PriorityType,
  },
  {
    id: "MRI016",
    result: "Glioma",
    confidence: 86,
    imageQuality: "Good",
    priority: "Standard Review" as PriorityType,
  },
  {
    id: "MRI019",
    result: "Suspicious",
    confidence: 91,
    imageQuality: "Good",
    priority: "Lower Priority" as PriorityType,
  },
];

export function PriorityReviewPage() {
  const navigate = useNavigate();

  const priorityCount = priorityCases.filter(
    (item) => item.priority === "Priority Review"
  ).length;

  const standardCount = priorityCases.filter(
    (item) => item.priority === "Standard Review"
  ).length;

  const lowerCount = priorityCases.filter(
    (item) => item.priority === "Lower Priority"
  ).length;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main priority-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">
              CLINICAL WORKFLOW
            </p>

            <h1>Priority Review</h1>
          </div>
        </header>

        <section className="priority-summary">
          <PrioritySummaryCard
            title="Priority Review"
            value={priorityCount}
            icon={<AlertTriangle size={19} />}
            variant="priority"
          />

          <PrioritySummaryCard
            title="Standard Review"
            value={standardCount}
            icon={<Clock3 size={19} />}
            variant="standard"
          />

          <PrioritySummaryCard
            title="Lower Priority"
            value={lowerCount}
            icon={<CheckCircle2 size={19} />}
            variant="lower"
          />
        </section>

        <section className="priority-panel">
          <div className="priority-panel-header">
            <div>
              <p className="section-label">
                AI-ASSISTED WORKFLOW
              </p>

              <h2>Cases Requiring Review</h2>
            </div>

            <span className="priority-total">
              {priorityCases.length} cases
            </span>
          </div>

          <div className="priority-table-wrapper">
            <table className="priority-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Image Quality</th>
                  <th>Priority</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {priorityCases.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.id}</strong>
                    </td>

                    <td>{item.result}</td>

                    <td>
                      <div className="priority-confidence">
                        <div className="priority-confidence-bar">
                          <div
                            className={`priority-confidence-fill ${
                              item.confidence >= 85
                                ? "high"
                                : item.confidence >= 70
                                ? "medium"
                                : "low"
                            }`}
                            style={{
                              width: `${item.confidence}%`,
                            }}
                          />
                        </div>

                        <span>{item.confidence}%</span>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`quality-badge ${
                          item.imageQuality === "Good"
                            ? "good"
                            : "fair"
                        }`}
                      >
                        {item.imageQuality}
                      </span>
                    </td>

                    <td>
                      <PriorityBadge
                        priority={item.priority}
                      />
                    </td>

                    <td>
                      <button
                        className="priority-view-button"
                        onClick={() =>
                          navigate(`/cases/${item.id}`)
                        }
                      >
                        <Eye size={14} />
                        View Case
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="priority-explanation">
            <div className="priority-explanation-icon">
              <AlertTriangle size={20} />
            </div>

            <div>
              <strong>
                How Review Priority is determined
              </strong>

              <p>
                The workflow indicator can consider AI confidence,
                uncertainty, image quality and screening outcome.
                It supports review prioritization and does not
                represent a diagnosis, emergency decision or
                treatment recommendation.
              </p>
            </div>
          </div>
        </section>

        <div className="priority-safe-note">
          <CheckCircle2 size={17} />
          <span>
            Final clinical interpretation remains with the clinician.
          </span>
        </div>
      </main>
    </div>
  );
}

function PrioritySummaryCard({
  title,
  value,
  icon,
  variant,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  variant: "priority" | "standard" | "lower";
}) {
  return (
    <div className={`priority-summary-card ${variant}`}>
      <div className="priority-summary-icon">
        {icon}
      </div>

      <div>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function PriorityBadge({
  priority,
}: {
  priority: PriorityType;
}) {
  const className =
    priority === "Priority Review"
      ? "priority"
      : priority === "Standard Review"
      ? "standard"
      : "lower";

  return (
    <span className={`priority-status-badge ${className}`}>
      {priority}
    </span>
  );
}