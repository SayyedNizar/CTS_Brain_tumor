import {
  AlertTriangle,
  ArrowLeft,
  Brain,
  CheckCircle2,
  Download,
  RefreshCw,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

type ReportData = {
  fileName: string;
  tumorStatus: string;
  classification: string;
  confidence: string;
  segmentation: string;
  measurements: string;
  reviewPriority: string;
  findings: string;
  segmentationDetails: string;
  quantitativeAnalysis: string;
  reviewDetails: string;
  clinicianReview: string;
};

const reportData: Record<
  string,
  ReportData
> = {
  MRI001: {
    fileName: "patient_mri_001.png",
    tumorStatus: "Suspicious",
    classification: "Glioma",
    confidence: "94%",
    segmentation: "Available",
    measurements: "Available",
    reviewPriority: "Priority Review",
    findings:
      "The uploaded MRI case has been identified as suspicious during the AI-assisted screening workflow. The current classification output indicates a predicted tumor pattern consistent with Glioma, with a model confidence of 94%.",
    segmentationDetails:
      "A tumor-region segmentation output is available for clinician review. The segmentation result provides a visual representation of the region identified by the segmentation model.",
    quantitativeAnalysis:
      "Available structured measurements may include tumor area and dimensions. Volumetric measurements are reported only when valid multi-slice or volumetric information is available.",
    reviewDetails:
      "This case has been assigned a Priority Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted findings should be reviewed by an authorized clinician before any clinical interpretation or further action.",
  },

  MRI002: {
    fileName: "patient_mri_002.png",
    tumorStatus: "No Tumor Detected",
    classification: "Normal",
    confidence: "97%",
    segmentation: "Not Required",
    measurements: "Not Required",
    reviewPriority: "Standard Review",
    findings:
      "The uploaded MRI case did not demonstrate a significant tumor pattern during the AI-assisted screening workflow. The current classification indicates No Tumor Detected with a model confidence of 97%.",
    segmentationDetails:
      "No tumor-region segmentation was required because the screening result did not identify a suspicious region requiring tumor segmentation.",
    quantitativeAnalysis:
      "No tumor-specific measurements were generated for this case because the screening workflow did not identify a suspicious tumor region.",
    reviewDetails:
      "This case has been assigned a Standard Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted screening result should still be reviewed by an authorized clinician before final clinical interpretation.",
  },

  MRI003: {
    fileName: "patient_mri_003.png",
    tumorStatus: "Suspicious",
    classification: "Meningioma",
    confidence: "89%",
    segmentation: "Available",
    measurements: "Available",
    reviewPriority: "Priority Review",
    findings:
      "The uploaded MRI case has been identified as suspicious during the AI-assisted screening workflow. The current classification output indicates a predicted tumor pattern consistent with Meningioma, with a model confidence of 89%.",
    segmentationDetails:
      "A tumor-region segmentation output is available for clinician review and provides a visual representation of the region identified by the segmentation model.",
    quantitativeAnalysis:
      "Available structured measurements may include tumor area and dimensions. Volumetric measurements are reported only when valid multi-slice or volumetric information is available.",
    reviewDetails:
      "This case has been assigned a Priority Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted findings should be reviewed by an authorized clinician before any clinical interpretation or further action.",
  },

  MRI004: {
    fileName: "patient_mri_004.png",
    tumorStatus: "No Tumor Detected",
    classification: "Normal",
    confidence: "96%",
    segmentation: "Not Required",
    measurements: "Not Required",
    reviewPriority: "Lower Priority",
    findings:
      "The uploaded MRI case did not demonstrate a significant tumor pattern during the AI-assisted screening workflow. The current classification indicates No Tumor Detected with a model confidence of 96%.",
    segmentationDetails:
      "No tumor-region segmentation was required for this case based on the screening output.",
    quantitativeAnalysis:
      "No tumor-specific measurements were generated because the screening result did not identify a suspicious tumor region.",
    reviewDetails:
      "This case has been assigned a Lower Priority workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted screening result should still be reviewed by an authorized clinician before final clinical interpretation.",
  },

  MRI005: {
    fileName: "patient_mri_005.png",
    tumorStatus: "Suspicious",
    classification: "Glioma",
    confidence: "72%",
    segmentation: "Available",
    measurements: "Available",
    reviewPriority: "Standard Review",
    findings:
      "The uploaded MRI case generated a suspicious screening result with a predicted tumor pattern consistent with Glioma. The model confidence for this case is 72%, requiring appropriate clinician review.",
    segmentationDetails:
      "A tumor-region segmentation output is available for clinician review and provides a visual representation of the suspected region.",
    quantitativeAnalysis:
      "Available structured measurements may include tumor area and dimensions. Volumetric measurements are reported only when valid multi-slice or volumetric information is available.",
    reviewDetails:
      "This case has been assigned a Standard Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "Because the confidence level is lower than the other suspicious cases, clinician review is particularly important before any interpretation or further action.",
  },

  MRI006: {
    fileName: "patient_mri_006.png",
    tumorStatus: "No Tumor Detected",
    classification: "Normal",
    confidence: "94%",
    segmentation: "Not Required",
    measurements: "Not Required",
    reviewPriority: "Standard Review",
    findings:
      "The uploaded MRI case did not demonstrate a significant tumor pattern during the AI-assisted screening workflow. The current classification indicates No Tumor Detected with a model confidence of 94%.",
    segmentationDetails:
      "No tumor-region segmentation was required for this case based on the screening output.",
    quantitativeAnalysis:
      "No tumor-specific measurements were generated because the screening result did not identify a suspicious tumor region.",
    reviewDetails:
      "This case has been assigned a Standard Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted screening result should still be reviewed by an authorized clinician before final clinical interpretation.",
  },

  MRI007: {
    fileName: "patient_mri_007.png",
    tumorStatus: "Suspicious",
    classification: "Glioma",
    confidence: "85%",
    segmentation: "Available",
    measurements: "Available",
    reviewPriority: "Priority Review",
    findings:
      "The uploaded MRI case has been identified as suspicious during the AI-assisted screening workflow. The current classification output indicates a predicted tumor pattern consistent with Glioma, with a model confidence of 85%.",
    segmentationDetails:
      "A tumor-region segmentation output is available for clinician review.",
    quantitativeAnalysis:
      "Available structured measurements may include tumor area and dimensions. Volumetric measurements are reported only when valid multi-slice or volumetric information is available.",
    reviewDetails:
      "This case has been assigned a Priority Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted findings should be reviewed by an authorized clinician before any clinical interpretation or further action.",
  },

  MRI008: {
    fileName: "patient_mri_008.png",
    tumorStatus: "No Tumor Detected",
    classification: "Normal",
    confidence: "98%",
    segmentation: "Not Required",
    measurements: "Not Required",
    reviewPriority: "Lower Priority",
    findings:
      "The uploaded MRI case did not demonstrate a significant tumor pattern during the AI-assisted screening workflow. The current classification indicates No Tumor Detected with a model confidence of 98%.",
    segmentationDetails:
      "No tumor-region segmentation was required for this case based on the screening output.",
    quantitativeAnalysis:
      "No tumor-specific measurements were generated because the screening result did not identify a suspicious tumor region.",
    reviewDetails:
      "This case has been assigned a Lower Priority workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted screening result should still be reviewed by an authorized clinician before final clinical interpretation.",
  },

  MRI009: {
    fileName: "patient_mri_009.png",
    tumorStatus: "Uncertain",
    classification: "Uncertain",
    confidence: "64%",
    segmentation: "Pending",
    measurements: "Pending",
    reviewPriority: "Priority Review",
    findings:
      "The uploaded MRI case generated an uncertain screening result with a model confidence of 64%. The current output does not provide sufficient confidence for a definitive automated classification.",
    segmentationDetails:
      "Additional review may be required before a reliable tumor-region segmentation can be confirmed.",
    quantitativeAnalysis:
      "Quantitative tumor measurements are pending because the screening output remains uncertain.",
    reviewDetails:
      "This case has been assigned a Priority Review workflow indicator due to the uncertain model output.",
    clinicianReview:
      "Clinician review is required to interpret this uncertain result and determine the appropriate next step.",
  },

  MRI010: {
    fileName: "patient_mri_010.png",
    tumorStatus: "No Tumor Detected",
    classification: "Normal",
    confidence: "95%",
    segmentation: "Not Required",
    measurements: "Not Required",
    reviewPriority: "Standard Review",
    findings:
      "The uploaded MRI case did not demonstrate a significant tumor pattern during the AI-assisted screening workflow. The current classification indicates No Tumor Detected with a model confidence of 95%.",
    segmentationDetails:
      "No tumor-region segmentation was required for this case based on the screening output.",
    quantitativeAnalysis:
      "No tumor-specific measurements were generated because the screening result did not identify a suspicious tumor region.",
    reviewDetails:
      "This case has been assigned a Standard Review workflow indicator based on the available screening and model-output information.",
    clinicianReview:
      "The displayed AI-assisted screening result should still be reviewed by an authorized clinician before final clinical interpretation.",
  },
};

export function ReportPage() {
  const navigate = useNavigate();
  const { caseId } = useParams();

  const currentCase = caseId || "MRI001";
  const report = reportData[currentCase];

  const handlePrintReport = () => {
    window.print();
  };

  if (!report) {
    return (
      <div className="dashboard-layout">

        <Sidebar />

        <main className="dashboard-main report-main">

          <section className="report-panel">

            <div className="report-panel-header">

              <div>
                <p className="section-label">
                  REPORT
                </p>

                <h2>
                  Report Not Found
                </h2>
              </div>

            </div>

            <div className="report-section">

              <p>
                No report is available for case{" "}
                <strong>{currentCase}</strong>.
              </p>

              <button
                type="button"
                className="report-back-button"
                onClick={() => navigate("/reports")}
              >
                <ArrowLeft size={16} />
                Back to Reports
              </button>

            </div>

          </section>

        </main>

      </div>
    );
  }

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main className="dashboard-main report-main">

        {/* HEADER */}
        <header className="report-header">

          <div>

            <p className="dashboard-eyebrow">
              AI-ASSISTED DOCUMENTATION
            </p>

            <h1>
              AI-Assisted Report
            </h1>

            <p className="report-case-id">
              Case ID: {currentCase}
            </p>

            <p className="report-case-id">
              File: {report.fileName}
            </p>

          </div>

        </header>

        {/* STRUCTURED FINDINGS */}
        <section className="report-panel">

          <div className="report-panel-header">

            <div>

              <p className="section-label">
                VERIFIED MODEL OUTPUT
              </p>

              <h2>
                Structured Findings
              </h2>

            </div>

          </div>

          <div className="report-facts-grid">

            <ReportFact
              label="Tumor Status"
              value={report.tumorStatus}
              variant={
                report.tumorStatus ===
                "No Tumor Detected"
                  ? "green"
                  : "warning"
              }
            />

            <ReportFact
              label="Classification"
              value={report.classification}
              variant="blue"
            />

            <ReportFact
              label="Confidence"
              value={report.confidence}
              variant="green"
            />

            <ReportFact
              label="Segmentation"
              value={report.segmentation}
              variant={
                report.segmentation ===
                "Available"
                  ? "green"
                  : "blue"
              }
            />

            <ReportFact
              label="Measurements"
              value={report.measurements}
              variant={
                report.measurements ===
                "Available"
                  ? "blue"
                  : "green"
              }
            />

            <ReportFact
              label="Review Priority"
              value={report.reviewPriority}
              variant={
                report.reviewPriority ===
                "Priority Review"
                  ? "warning"
                  : "blue"
              }
            />

          </div>

        </section>

        {/* GENERATED REPORT */}
        <section className="report-panel">

          <div className="report-panel-header">

            <div>

              <p className="section-label">
                GROUNDED NARRATIVE
              </p>

              <h2>
                Generated Report
              </h2>

            </div>

            <span className="grounded-badge">
              Grounded
            </span>

          </div>

          <article className="report-document">

            <div className="report-document-header">

              <div className="report-document-brand">

                <Brain size={25} />

                <div>

                  <strong>
                    BRAIN MRI ANALYSIS SYSTEM
                  </strong>

                  <span>
                    AI-Assisted Clinical Decision Support
                  </span>

                </div>

              </div>

              <div className="report-meta">

                <span>
                  Case ID: {currentCase}
                </span>

                <span>
                  File: {report.fileName}
                </span>

                <span>
                  Status: Pending Clinician Review
                </span>

              </div>

            </div>

            <div className="report-section">

              <h3>
                AI-Assisted Findings
              </h3>

              <p>
                {report.findings}
              </p>

            </div>

            <div className="report-section">

              <h3>
                Segmentation
              </h3>

              <p>
                {report.segmentationDetails}
              </p>

            </div>

            <div className="report-section">

              <h3>
                Quantitative Analysis
              </h3>

              <p>
                {report.quantitativeAnalysis}
              </p>

            </div>

            <div className="report-section">

              <h3>
                Review Priority
              </h3>

              <p>
                {report.reviewDetails}
              </p>

            </div>

            <div className="report-section">

              <h3>
                Clinician Review
              </h3>

              <p>
                {report.clinicianReview}
              </p>

            </div>

          </article>

        </section>

        {/* EVIDENCE */}
        <section className="report-evidence-card">

          <div className="report-evidence-icon">
            <CheckCircle2 size={20} />
          </div>

          <div className="report-evidence-content">

            <strong>
              Evidence-linked reporting
            </strong>

            <p>
              Important statements in the report can be
              traced back to the underlying segmentation,
              XAI visualization or computed measurement.
            </p>

          </div>

          <button
            type="button"
            className="evidence-button"
            onClick={() =>
              navigate(
                `/cases/${currentCase}/evidence`
              )
            }
          >
            View Evidence
          </button>

        </section>

        {/* ACTIONS */}
        <div className="report-actions">

          <button
            type="button"
            className="report-back-button"
            onClick={() =>
              navigate("/reports")
            }
          >
            <ArrowLeft size={16} />
            Back to Reports
          </button>

          <div className="report-right-actions">

            <button
              type="button"
              className="report-secondary-button"
              onClick={() =>
                window.location.reload()
              }
            >
              <RefreshCw size={15} />
              Regenerate
            </button>

            <button
              type="button"
              className="report-primary-button"
              onClick={handlePrintReport}
            >
              <Download size={15} />
              Print / Save as PDF
            </button>

          </div>

        </div>

        {/* DISCLAIMER */}
        <div className="report-disclaimer">

          <AlertTriangle size={17} />

          <p>
            AI-assisted analysis for clinician review.
            This report is not a standalone medical
            diagnosis and should not be used as an
            emergency or treatment decision.
          </p>

        </div>

      </main>

    </div>
  );
}

function ReportFact({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant:
    | "warning"
    | "blue"
    | "green";
}) {
  return (
    <div
      className={`report-fact ${variant}`}
    >
      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>
    </div>
  );
}