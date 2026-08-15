import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  User,
} from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";

type AnalysisTab =
  | "overview"
  | "segmentation"
  | "roi"
  | "classification"
  | "xai"
  | "measurements";

export function CaseAnalysisPage() {
  const { caseId } = useParams();

  const [activeTab, setActiveTab] =
    useState<AnalysisTab>("overview");

  const [zoom, setZoom] = useState(1);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [maskVisible, setMaskVisible] = useState(true);
  const [heatmapOpacity, setHeatmapOpacity] = useState(65);

  const caseNumber = caseId || "MRI001";

  return (
    <div className="dashboard-layout">

      <Sidebar />

      {/* MAIN */}

      <main className="dashboard-main analysis-main">

        {/* HEADER */}

        <header className="analysis-header">

          <div>
            <p className="dashboard-eyebrow">
              CASE ANALYSIS
            </p>

            <div className="analysis-title-row">

              <h1>
                Case {caseNumber}
              </h1>

              <span className="analysis-priority-badge">
                Priority Review
              </span>

            </div>
          </div>

          <button className="profile-button">
            <User size={20} />
          </button>

        </header>

        {/* CASE SUMMARY */}

        <section className="analysis-summary">

          <SummaryMetric
            label="Tumor Status"
            value="Suspicious"
            variant="warning"
          />

          <SummaryMetric
            label="Classification"
            value="Glioma"
            variant="blue"
          />

          <SummaryMetric
            label="Confidence"
            value="94%"
            variant="green"
          />

          <SummaryMetric
            label="Image Quality"
            value="Good"
            variant="green"
          />

        </section>

        {/* TABS */}

        <section className="analysis-tabs">

          <TabButton
            label="Overview"
            active={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
          />

          <TabButton
            label="Segmentation"
            active={activeTab === "segmentation"}
            onClick={() => setActiveTab("segmentation")}
          />

          <TabButton
            label="ROI"
            active={activeTab === "roi"}
            onClick={() => setActiveTab("roi")}
          />

          <TabButton
            label="Classification"
            active={activeTab === "classification"}
            onClick={() => setActiveTab("classification")}
          />

          <TabButton
            label="XAI"
            active={activeTab === "xai"}
            onClick={() => setActiveTab("xai")}
          />

          <TabButton
            label="Measurements"
            active={activeTab === "measurements"}
            onClick={() => setActiveTab("measurements")}
          />

        </section>

        {/* CONTENT */}

        <section className="analysis-content">

          {activeTab === "overview" && (
            <OverviewTab
              zoom={zoom}
              setZoom={setZoom}
              overlayVisible={overlayVisible}
              setOverlayVisible={setOverlayVisible}
              maskVisible={maskVisible}
              setMaskVisible={setMaskVisible}
            />
          )}

          {activeTab === "segmentation" && (
            <SegmentationTab
              zoom={zoom}
              setZoom={setZoom}
              overlayVisible={overlayVisible}
              setOverlayVisible={setOverlayVisible}
              maskVisible={maskVisible}
              setMaskVisible={setMaskVisible}
            />
          )}

          {activeTab === "roi" && (
            <RoiTab />
          )}

          {activeTab === "classification" && (
            <ClassificationTab />
          )}

          {activeTab === "xai" && (
            <XaiTab
              zoom={zoom}
              setZoom={setZoom}
              heatmapOpacity={heatmapOpacity}
              setHeatmapOpacity={setHeatmapOpacity}
            />
          )}

          {activeTab === "measurements" && (
            <MeasurementsTab />
          )}

        </section>

      </main>
    </div>
  );
}

/* =========================================
   OVERVIEW
========================================= */

function OverviewTab({
  zoom,
  setZoom,
  overlayVisible,
  setOverlayVisible,
  maskVisible,
  setMaskVisible,
}: {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  overlayVisible: boolean;
  setOverlayVisible: React.Dispatch<React.SetStateAction<boolean>>;
  maskVisible: boolean;
  setMaskVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <div className="analysis-grid">

      <section className="analysis-panel image-panel">

        <PanelHeader
          title="MRI Analysis"
          subtitle="Original scan and model overlays"
        />

        <MRIViewer
          zoom={zoom}
          setZoom={setZoom}
          overlayVisible={overlayVisible}
          setOverlayVisible={setOverlayVisible}
          maskVisible={maskVisible}
          setMaskVisible={setMaskVisible}
        />

      </section>

      <aside className="analysis-side-column">

        <AnalysisFinding
          title="Tumor Status"
          value="Suspicious"
          icon={<AlertTriangle size={17} />}
          variant="warning"
        />

        <AnalysisFinding
          title="Classification"
          value="Glioma"
          icon={<Brain size={17} />}
          variant="blue"
        />

        <AnalysisFinding
          title="Confidence"
          value="94%"
          icon={<CheckCircle2 size={17} />}
          variant="green"
        />

        <AnalysisFinding
          title="Review Priority"
          value="Priority Review"
          icon={<AlertTriangle size={17} />}
          variant="warning"
        />

      </aside>

    </div>
  );
}

/* =========================================
   SEGMENTATION
========================================= */

function SegmentationTab({
  zoom,
  setZoom,
  overlayVisible,
  setOverlayVisible,
  maskVisible,
  setMaskVisible,
}: {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  overlayVisible: boolean;
  setOverlayVisible: React.Dispatch<React.SetStateAction<boolean>>;
  maskVisible: boolean;
  setMaskVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <div className="segmentation-layout">

      <section className="analysis-panel">

        <PanelHeader
          title="Tumor Segmentation"
          subtitle="Pixel-level tumor region visualization"
        />

        <MRIViewer
          zoom={zoom}
          setZoom={setZoom}
          overlayVisible={overlayVisible}
          setOverlayVisible={setOverlayVisible}
          maskVisible={maskVisible}
          setMaskVisible={setMaskVisible}
        />

      </section>

      <section className="segmentation-info">

        <InfoCard
          title="Segmentation Output"
          value="Available"
        />

        <InfoCard
          title="Segmentation Quality"
          value="High"
        />

        <InfoCard
          title="Mask Status"
          value="Generated"
        />

      </section>

    </div>
  );
}

/* =========================================
   ROI
========================================= */

function RoiTab() {
  return (
    <div className="analysis-panel">

      <PanelHeader
        title="Tumor + Surrounding Context"
        subtitle="Context-aware region used for classification"
      />

      <div className="roi-grid">

        <ImageCard
          title="Original MRI"
          label="Input"
          mode="original"
        />

        <ImageCard
          title="Tumor Region"
          label="Segmented ROI"
          mode="tumor"
        />

        <ImageCard
          title="Tumor + Context"
          label="Classifier ROI"
          mode="context"
        />

      </div>

      <div className="roi-explanation">

        <div className="roi-step">
          <span>01</span>
          MRI
        </div>

        <div className="roi-arrow">→</div>

        <div className="roi-step">
          <span>02</span>
          Tumor Mask
        </div>

        <div className="roi-arrow">→</div>

        <div className="roi-step">
          <span>03</span>
          Tumor + Surrounding Tissue
        </div>

        <div className="roi-arrow">→</div>

        <div className="roi-step">
          <span>04</span>
          Classification
        </div>

      </div>

    </div>
  );
}

/* =========================================
   CLASSIFICATION
========================================= */

function ClassificationTab() {
  return (
    <div className="analysis-grid classification-grid">

      <section className="analysis-panel">

        <PanelHeader
          title="Tumor Classification"
          subtitle="AI-assisted classification output"
        />

        <div className="classification-result">

          <span className="classification-label">
            Predicted Class
          </span>

          <strong>
            Glioma
          </strong>

          <span className="classification-confidence">
            Confidence: 94%
          </span>

        </div>

        <div className="probability-list">

          <ProbabilityRow
            label="Glioma"
            value={94}
          />

          <ProbabilityRow
            label="Meningioma"
            value={4}
          />

          <ProbabilityRow
            label="Pituitary"
            value={2}
          />

        </div>

      </section>

      <section className="analysis-panel">

        <PanelHeader
          title="Model Information"
          subtitle="Frontend demonstration metadata"
        />

        <div className="model-info-list">

          <InfoCard
            title="Model"
            value="Vision Transformer"
          />

          <InfoCard
            title="Prediction State"
            value="High Confidence"
          />

          <InfoCard
            title="Review"
            value="Clinician Required"
          />

        </div>

      </section>

    </div>
  );
}

/* =========================================
   XAI
========================================= */

function XaiTab({
  zoom,
  setZoom,
  heatmapOpacity,
  setHeatmapOpacity,
}: {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  heatmapOpacity: number;
  setHeatmapOpacity: React.Dispatch<React.SetStateAction<number>>;
}) {
  return (
    <div className="analysis-panel">

      <PanelHeader
        title="Explainable AI"
        subtitle="Model attention visualization"
      />

      <div className="xai-viewer">

        <div className="xai-image-layer">

          <div
            className="mri-placeholder xai-image"
            style={{
              transform: `scale(${zoom})`,
            }}
          >
            <div className="synthetic-brain">
              <div className="brain-outer">
                <div className="brain-inner" />
                <div
                  className="heat-zone"
                  style={{
                    opacity: heatmapOpacity / 100,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="xai-label">
            Grad-CAM / XAI
          </div>

        </div>

      </div>

      <div className="viewer-toolbar">

        <button
          onClick={() =>
            setZoom((value) =>
              Math.min(value + 0.1, 2)
            )
          }
        >
          <Plus size={15} />
        </button>

        <button
          onClick={() =>
            setZoom((value) =>
              Math.max(value - 0.1, 0.7)
            )
          }
        >
          <Minus size={15} />
        </button>

        <button
          onClick={() => setZoom(1)}
        >
          <RotateCcw size={15} />
          Reset
        </button>

        <button>
          <Maximize2 size={15} />
          Fullscreen
        </button>

        <label className="opacity-control">
          Heatmap Opacity

          <input
            type="range"
            min="0"
            max="100"
            value={heatmapOpacity}
            onChange={(event) =>
              setHeatmapOpacity(
                Number(event.target.value)
              )
            }
          />

          {heatmapOpacity}%
        </label>

      </div>

      <div className="xai-disclaimer">

        <AlertTriangle size={17} />

        <p>
          The XAI visualization highlights regions that
          influenced the model prediction. It is an
          explanation aid and does not independently
          establish a diagnosis.
        </p>

      </div>

    </div>
  );
}

/* =========================================
   MEASUREMENTS
========================================= */

function MeasurementsTab() {
  return (
    <div className="analysis-panel">

      <PanelHeader
        title="Tumor Measurements"
        subtitle="Quantitative values derived from available segmentation data"
      />

      <div className="measurement-grid">

        <MeasurementCard
          title="Tumor Area"
          value="125.4"
          unit="mm²"
        />

        <MeasurementCard
          title="Width"
          value="28.6"
          unit="mm"
        />

        <MeasurementCard
          title="Height"
          value="31.2"
          unit="mm"
        />

        <MeasurementCard
          title="Volume"
          value="Unavailable"
          unit=""
        />

      </div>

      <div className="measurement-note">

        <AlertTriangle size={17} />

        <p>
          Tumor volume is shown as unavailable because
          volumetric information must be supported by
          appropriate multi-slice or 3D data and a valid
          calculation method.
        </p>

      </div>

    </div>
  );
}

/* =========================================
   REUSABLE COMPONENTS
========================================= */

function PanelHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="analysis-panel-header">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: "warning" | "blue" | "green";
}) {
  return (
    <div className={`analysis-summary-card ${variant}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`analysis-tab ${
        active ? "active" : ""
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function AnalysisFinding({
  title,
  value,
  icon,
  variant,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  variant: "warning" | "blue" | "green";
}) {
  return (
    <div className={`analysis-finding ${variant}`}>
      <div className="analysis-finding-icon">
        {icon}
      </div>

      <div>
        <span>{title}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function InfoCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="analysis-info-card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ProbabilityRow({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="probability-row">

      <div className="probability-label">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>

      <div className="probability-bar">
        <div
          style={{
            width: `${value}%`,
          }}
        />
      </div>

    </div>
  );
}

function MeasurementCard({
  title,
  value,
  unit,
}: {
  title: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="measurement-card">

      <span>{title}</span>

      <strong>
        {value}
      </strong>

      {unit && <small>{unit}</small>}

    </div>
  );
}

/* =========================================
   MRI VIEWER
========================================= */

function MRIViewer({
  zoom,
  setZoom,
  overlayVisible,
  setOverlayVisible,
  maskVisible,
  setMaskVisible,
}: {
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  overlayVisible: boolean;
  setOverlayVisible: React.Dispatch<React.SetStateAction<boolean>>;
  maskVisible: boolean;
  setMaskVisible: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <>

      <div className="mri-viewer">

        <div className="mri-image-stage">

          <div
            className="mri-placeholder"
            style={{
              transform: `scale(${zoom})`,
            }}
          >
            <div className="synthetic-brain">

              <div className="brain-outer">

                <div className="brain-inner" />

                {maskVisible && (
                  <div className="tumor-mask" />
                )}

                {overlayVisible && (
                  <div className="tumor-overlay" />
                )}

              </div>

            </div>
          </div>

          <div className="mri-corner-label">
            MRI • Axial View
          </div>

        </div>

      </div>

      <div className="viewer-toolbar">

        <button
          onClick={() =>
            setZoom((value) =>
              Math.min(value + 0.1, 2)
            )
          }
        >
          <Plus size={15} />
        </button>

        <button
          onClick={() =>
            setZoom((value) =>
              Math.max(value - 0.1, 0.7)
            )
          }
        >
          <Minus size={15} />
        </button>

        <button
          onClick={() => setZoom(1)}
        >
          <RotateCcw size={15} />
          Reset
        </button>

        <button>
          <Maximize2 size={15} />
          Fullscreen
        </button>

        <label className="viewer-toggle">
          <input
            type="checkbox"
            checked={maskVisible}
            onChange={(event) =>
              setMaskVisible(event.target.checked)
            }
          />
          Mask
        </label>

        <label className="viewer-toggle">
          <input
            type="checkbox"
            checked={overlayVisible}
            onChange={(event) =>
              setOverlayVisible(event.target.checked)
            }
          />
          Overlay
        </label>

      </div>

    </>
  );
}

function ImageCard({
  title,
  label,
  mode,
}: {
  title: string;
  label: string;
  mode: "original" | "tumor" | "context";
}) {
  return (
    <div className="image-card">

      <div className="image-card-header">
        <div>
          <strong>{title}</strong>
          <span>{label}</span>
        </div>
      </div>

      <div className="small-mri-stage">

        <div className="synthetic-brain">

          <div className="brain-outer">

            <div className="brain-inner" />

            {mode !== "original" && (
              <div className="tumor-mask" />
            )}

            {mode === "context" && (
              <div className="context-ring" />
            )}

          </div>

        </div>

      </div>

    </div>
  );
}