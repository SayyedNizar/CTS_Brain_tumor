import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Upload,
} from "lucide-react";

import { Sidebar } from "../components/layout/Sidebar";

const recentCases = [
  {
    id: "MRI001",
    result: "Glioma",
    confidence: "94%",
    priority: "Priority Review",
    type: "priority",
  },
  {
    id: "MRI002",
    result: "No Tumor Detected",
    confidence: "97%",
    priority: "Standard Review",
    type: "standard",
  },
  {
    id: "MRI003",
    result: "Meningioma",
    confidence: "89%",
    priority: "Priority Review",
    type: "priority",
  },
  {
    id: "MRI004",
    result: "No Tumor Detected",
    confidence: "96%",
    priority: "Lower Priority",
    type: "lower",
  },
  {
    id: "MRI005",
    result: "Glioma",
    confidence: "72%",
    priority: "Standard Review",
    type: "standard",
  },
];

export function DashboardPage() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-layout">

      {/* REUSABLE SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>
            <p className="dashboard-eyebrow">
              CLINICAL WORKSPACE
            </p>

            <h1>
              Welcome, Dr. Sharma
            </h1>
          </div>
          
        </header>

        {/* STATISTICS */}
        <section className="dashboard-stats">

          <StatCard
            title="Total Cases"
            value="20"
            icon={<Activity size={20} />}
            className="blue"
          />

          <StatCard
            title="Suspicious"
            value="7"
            icon={<AlertTriangle size={20} />}
            className="orange"
          />

          <StatCard
            title="No Tumor"
            value="11"
            icon={<CheckCircle2 size={20} />}
            className="green"
          />

          <StatCard
            title="Priority Review"
            value="5"
            icon={<AlertTriangle size={20} />}
            className="red"
          />

          <StatCard
            title="Standard Review"
            value="10"
            icon={<Clock3 size={20} />}
            className="yellow"
          />

          <StatCard
            title="Lower Priority"
            value="5"
            icon={<CheckCircle2 size={20} />}
            className="green"
          />

        </section>

        {/* ACTION BAR */}
        <section className="dashboard-actions">

          <button
            className="primary-action"
            onClick={() => navigate("/upload")}
          >
            <Upload size={18} />
            Upload MRI Batch
          </button>

          <button
            className="secondary-action"
            onClick={() => navigate("/cases")}
          >
            View All Cases
            <ChevronRight size={17} />
          </button>

        </section>

        {/* RECENT CASES */}
        <section className="cases-panel">

          <div className="panel-header">

            <div>
              <p className="section-label">
                CASE MANAGEMENT
              </p>

              <h2>
                Recent Cases
              </h2>
            </div>

            <button
              className="view-all-button"
              onClick={() => navigate("/cases")}
            >
              View All
              <ChevronRight size={16} />
            </button>

          </div>

          <div className="cases-table-wrapper">

            <table className="cases-table">

              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Priority</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {recentCases.map((caseItem) => (

                  <tr key={caseItem.id}>

                    <td>
                      <strong>
                        {caseItem.id}
                      </strong>
                    </td>

                    <td>
                      {caseItem.result}
                    </td>

                    <td>
                      <span className="confidence">
                        {caseItem.confidence}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`priority-badge ${caseItem.type}`}
                      >
                        {caseItem.priority}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-case-button"
                        onClick={() =>
                          navigate(
                            `/cases/${caseItem.id}`
                          )
                        }
                      >
                        View
                      </button>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

        {/* AI SAFETY NOTICE */}
        <section className="ai-notice">

          <div className="ai-notice-icon">
            <Brain size={22} />
          </div>

          <div>

            <strong>
              AI-Assisted Clinical Decision Support
            </strong>

            <p>
              AI outputs are workflow-support information for
              clinician review and are not a diagnosis,
              emergency decision, or treatment recommendation.
            </p>

          </div>

        </section>

      </main>

    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  className,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  className: string;
}) {
  return (
    <div className={`stat-card ${className}`}>

      <div className="stat-card-top">

        <span>
          {title}
        </span>

        <div className="stat-icon">
          {icon}
        </div>

      </div>

      <strong>
        {value}
      </strong>

    </div>
  );
}