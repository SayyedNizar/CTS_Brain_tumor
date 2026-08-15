import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileText,
  User,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

type EvidenceType =
  | "segmentation"
  | "xai"
  | "measurement"
  | "classification";

export function EvidencePage() {
  const navigate = useNavigate();
  const { caseId } = useParams();

  const currentCase = caseId || "MRI001";

  const [selectedEvidence, setSelectedEvidence] =
    useState<EvidenceType>("segmentation");

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main evidence-main">

        <header className="report-header">

          <div>
            <p className="dashboard-eyebrow">
              TRACEABLE AI OUTPUT
            </p>

            <h1>
              Evidence Linking
            </h1>

            <p className="report-case-id">
              Case ID: {currentCase}
            </p>
          </div>

          <button className="profile-button">
            <User size={20} />
          </button>

        </header>

        <section className="evidence-layout">

          {/* REPORT STATEMENT */}

          <aside className="evidence-sidebar">

            <div className="evidence-section-heading">
              <p className="section-label">
                REPORT STATEMENT
              </p>

              <h2>
                Finding
              </h2>
            </div>

            <div className="statement-card">

              <div className="statement-icon">
                <FileText size={17} />
              </div>

              <p>
                A suspected lesion is identified and
                requires clinician review based on the
                available AI-assisted analysis.
              </p>

              <span className="statement-meta">
                Report section: AI-Assisted Findings
              </span>

            </div>

            <div className="evidence-types">

              <button
                className={`evidence-type ${
                  selectedEvidence === "segmentation"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setSelectedEvidence("segmentation")
                }
              >
                <div>
                  <strong>
                    Segmentation Mask
                  </strong>

                  <span>
                    Visual tumor region
                  </span>
                </div>

                <Eye size={15} />
              </button>

              <button
                className={`evidence-type ${
                  selectedEvidence === "xai"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setSelectedEvidence("xai")
                }
              >
                <div>
                  <strong>
                    XAI Heatmap
                  </strong>

                  <span>
                    Model attention
                  </span>
                </div>

                <Eye size={15} />
              </button>

              <button
                className={`evidence-type ${
                  selectedEvidence === "measurement"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setSelectedEvidence("measurement")
                }
              >
                <div>
                  <strong>
                    Measurement
                  </strong>

                  <span>
                    Computed metric
                  </span>
                </div>

                <Eye size={15} />
              </button>

              <button
                className={`evidence-type ${
                  selectedEvidence === "classification"
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  setSelectedEvidence("classification")
                }
              >
                <div>
                  <strong>
                    Classification
                  </strong>

                  <span>
                    Model output
                  </span>
                </div>

                <Eye size={15} />
              </button>

            </div>

            <button
              className="evidence-back-button"
              onClick={() =>
                navigate(`/cases/${currentCase}/report`)
              }
            >
              <ArrowLeft size={15} />
              Back to Report
            </button>

          </aside>

          {/* EVIDENCE CONTENT */}

          <section className="evidence-content">

            <div className="evidence-content-header">

              <div>
                <p className="section-label">
                  SUPPORTING EVIDENCE
                </p>

                <h2>
                  {getEvidenceTitle(selectedEvidence)}
                </h2>

                <p>
                  Showing the frontend representation of
                  the evidence associated with the selected
                  report statement.
                </p>
              </div>

              <span className="evidence-verified">
                <CheckCircle2 size={13} />
                Traceable
              </span>

            </div>

            {selectedEvidence === "segmentation" && (
              <SegmentationEvidence />
            )}

            {selectedEvidence === "xai" && (
              <XaiEvidence />
            )}

            {selectedEvidence === "measurement" && (
              <MeasurementEvidence />
            )}

            {selectedEvidence === "classification" && (
              <ClassificationEvidence />
            )}

          </section>

        </section>

        <div className="evidence-disclaimer">

          <AlertTriangle size={17} />

          <p>
            Evidence linking shows the model artifacts associated
            with a report statement. These artifacts support
            clinician review and do not independently establish
            a medical diagnosis.
          </p>

        </div>

      </main>
    </div>
  );
}

function getEvidenceTitle(
  type: EvidenceType
) {
  switch (type) {
    case "segmentation":
      return "Segmentation Evidence";

    case "xai":
      return "XAI Evidence";

    case "measurement":
      return "Measurement Evidence";

    case "classification":
      return "Classification Evidence";
  }
}

function SegmentationEvidence() {
  return (
    <div className="evidence-visual-panel">

      <div className="evidence-image-grid">

        <EvidenceImage
          title="Original MRI"
          type="original"
        />

        <EvidenceImage
          title="Segmentation Mask"
          type="segmentation"
        />

        <EvidenceImage
          title="Overlay"
          type="overlay"
        />

      </div>

      <EvidenceMetadata
        rows={[
          ["Artifact", "Segmentation Mask"],
          ["Status", "Available"],
          ["Purpose", "Tumor region visualization"],
          ["Source", "Segmentation model output"],
        ]}
      />

    </div>
  );
}

function XaiEvidence() {
  return (
    <div className="evidence-visual-panel">

      <EvidenceImage
        title="Model Attention / Grad-CAM"
        type="xai"
        large
      />

      <EvidenceMetadata
        rows={[
          ["Artifact", "XAI Heatmap"],
          ["Status", "Available"],
          ["Purpose", "Model attention visualization"],
          ["Interpretation", "Explanation aid"],
        ]}
      />

    </div>
  );
}

function MeasurementEvidence() {
  return (
    <div className="evidence-visual-panel">

      <div className="measurement-evidence-grid">

        <div>
          <span>
            Tumor Area
          </span>

          <strong>
            125.4
          </strong>

          <small>
            mm²
          </small>
        </div>

        <div>
          <span>
            Width
          </span>

          <strong>
            28.6
          </strong>

          <small>
            mm
          </small>
        </div>

        <div>
          <span>
            Height
          </span>

          <strong>
            31.2
          </strong>

          <small>
            mm
          </small>
        </div>

        <div>
          <span>
            Volume
          </span>

          <strong>
            Unavailable
          </strong>
        </div>

      </div>

      <EvidenceMetadata
        rows={[
          ["Artifact", "Tumor measurements"],
          ["Status", "Available"],
          ["Volume", "Unavailable for current dataset"],
          ["Source", "Computed from available segmentation"],
        ]}
      />

    </div>
  );
}

function ClassificationEvidence() {
  return (
    <div className="evidence-visual-panel">

      <div className="classification-evidence">

        <div className="classification-evidence-main">
          <span>
            Predicted Class
          </span>

          <strong>
            Glioma
          </strong>

          <small>
            Confidence: 94%
          </small>
        </div>

        <div className="classification-probabilities">

          <Probability
            label="Glioma"
            value={94}
          />

          <Probability
            label="Meningioma"
            value={4}
          />

          <Probability
            label="Pituitary"
            value={2}
          />

        </div>

      </div>

      <EvidenceMetadata
        rows={[
          ["Artifact", "Classification output"],
          ["Status", "Available"],
          ["Model", "Classifier"],
          ["Purpose", "Tumor pattern classification"],
        ]}
      />

    </div>
  );
}

function EvidenceImage({
  title,
  type,
  large = false,
}: {
  title: string;
  type: "original" | "segmentation" | "overlay" | "xai";
  large?: boolean;
}) {
  return (
    <div
      className={`evidence-image-card ${
        large ? "large" : ""
      }`}
    >

      <div className="evidence-image-title">
        {title}
      </div>

      <div className="evidence-image-stage">

        <div className="evidence-brain">

          <div className="evidence-brain-outer">

            <div className="evidence-brain-inner" />

            {type !== "original" && (
              <div className="evidence-tumor" />
            )}

            {type === "overlay" && (
              <div className="evidence-ring" />
            )}

            {type === "xai" && (
              <div className="evidence-heat" />
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

function EvidenceMetadata({
  rows,
}: {
  rows: [string, string][];
}) {
  return (
    <div className="evidence-metadata">

      {rows.map(([label, value]) => (
        <div
          className="evidence-metadata-row"
          key={label}
        >
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}

    </div>
  );
}

function Probability({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="evidence-probability">

      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>

      <div className="evidence-probability-bar">
        <div
          style={{
            width: `${value}%`,
          }}
        />
      </div>

    </div>
  );
}