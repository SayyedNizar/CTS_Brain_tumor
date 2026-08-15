import {
  AlertTriangle,
  ArrowLeft,
  Brain,
  CheckCircle2,
  Save,
  User,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

export function ClinicianReviewPage() {
  const navigate = useNavigate();
  const { caseId } = useParams();

  const currentCase = caseId || "MRI001";

  const [reviewStatus, setReviewStatus] = useState<
    "reviewed" | "further-review" | ""
  >("");

  const [comments, setComments] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!reviewStatus) {
      return;
    }

    setSaved(true);

    // Backend review API will be connected here later.
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      {/* MAIN */}

      <main className="dashboard-main review-main">

        {/* HEADER */}

        <header className="review-header">

          <div>
            <p className="dashboard-eyebrow">
              HUMAN-IN-THE-LOOP VALIDATION
            </p>

            <h1>
              Clinician Review
            </h1>

            <p>
              Case ID: {currentCase}
            </p>
          </div>

          <button className="profile-button">
            <User size={20} />
          </button>

        </header>

        {/* STATUS BANNER */}

        <section className="review-banner">

          <div className="review-banner-icon">
            <Brain size={22} />
          </div>

          <div>
            <strong>
              AI-assisted analysis ready for clinician review
            </strong>

            <span>
              Please review the model outputs before finalizing
              the case.
            </span>
          </div>

        </section>

        {/* AI SUMMARY */}

        <section className="review-panel">

          <div className="review-panel-header">

            <div>
              <p className="section-label">
                AI ANALYSIS SUMMARY
              </p>

              <h2>
                Current Case Findings
              </h2>
            </div>

            <span className="review-status-label">
              Pending Review
            </span>

          </div>

          <div className="review-summary-grid">

            <ReviewMetric
              label="Tumor Status"
              value="Suspicious"
              variant="warning"
            />

            <ReviewMetric
              label="Classification"
              value="Glioma"
              variant="blue"
            />

            <ReviewMetric
              label="Confidence"
              value="94%"
              variant="green"
            />

            <ReviewMetric
              label="Priority"
              value="Priority Review"
              variant="warning"
            />

          </div>

        </section>

        {/* REVIEW DECISION */}

        <section className="review-panel">

          <div className="review-panel-header">

            <div>
              <p className="section-label">
                CLINICIAN DECISION
              </p>

              <h2>
                Review the AI Output
              </h2>
            </div>

          </div>

          <div className="review-options">

            <button
              type="button"
              className={`review-option ${
                reviewStatus === "reviewed"
                  ? "selected approved"
                  : ""
              }`}
              onClick={() => {
                setReviewStatus("reviewed");
                setSaved(false);
              }}
            >
              <div className="review-option-icon approved">
                <CheckCircle2 size={20} />
              </div>

              <div>
                <strong>
                  Reviewed
                </strong>

                <p>
                  AI output reviewed and accepted for this
                  workflow stage.
                </p>
              </div>

              <div className="review-radio">
                {reviewStatus === "reviewed" && "✓"}
              </div>

            </button>

            <button
              type="button"
              className={`review-option ${
                reviewStatus === "further-review"
                  ? "selected warning"
                  : ""
              }`}
              onClick={() => {
                setReviewStatus("further-review");
                setSaved(false);
              }}
            >
              <div className="review-option-icon warning">
                <AlertTriangle size={20} />
              </div>

              <div>
                <strong>
                  Requires Further Review
                </strong>

                <p>
                  Additional clinician assessment is required
                  before this case can proceed.
                </p>
              </div>

              <div className="review-radio">
                {reviewStatus === "further-review" && "✓"}
              </div>

            </button>

          </div>

          {/* COMMENTS */}

          <div className="review-comments">

            <label htmlFor="review-comments">
              Clinician Comments
            </label>

            <textarea
              id="review-comments"
              placeholder="Enter review comments, observations, or clarification..."
              value={comments}
              onChange={(event) =>
                setComments(event.target.value)
              }
            />

            <span>
              Comments are stored as part of the case review
              record when the backend is connected.
            </span>

          </div>

          {/* SAVE */}

          <div className="review-actions">

            <button
              className="review-back-button"
              onClick={() =>
                navigate(`/cases/${currentCase}`)
              }
            >
              <ArrowLeft size={15} />
              Back to Case
            </button>

            <button
              className="review-save-button"
              disabled={!reviewStatus}
              onClick={handleSave}
            >
              <Save size={15} />
              Save Review & Proceed
            </button>

          </div>

          {saved && (
            <div className="review-success">

              <CheckCircle2 size={18} />

              <div>
                <strong>
                  Review saved successfully
                </strong>

                <span>
                  This is currently stored in frontend demo
                  state. Backend persistence will be connected later.
                </span>
              </div>

            </div>
          )}

        </section>

        {/* DISCLAIMER */}

        <div className="review-disclaimer">

          <AlertTriangle size={17} />

          <p>
            The clinician remains responsible for final clinical
            interpretation. AI-assisted outputs are provided as
            workflow-support information only.
          </p>

        </div>

      </main>
    </div>
  );
}

function ReviewMetric({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: "warning" | "blue" | "green";
}) {
  return (
    <div className={`review-metric ${variant}`}>

      <span>{label}</span>

      <strong>{value}</strong>

    </div>
  );
}