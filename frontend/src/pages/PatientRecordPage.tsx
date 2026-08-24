import { formatLocalTime } from '../utils/date';
import {
  CalendarDays,
  CheckCircle2,
  Download,
  FileImage,
  FileText,
  GitCompare,
  Loader2,
  Plus,
  ScanSearch,
  Upload as UploadIcon,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";
import {
  ValidationResultsPanel,
  ValidationTestModal,
} from "../components/validation/ValidationUI";
import {
  patientService,
  type PatientDetail,
} from "../services/patientService";
import type { MRIValidationResponse } from "../types";

type ScanStatus = "Normal" | "Pituitary" | "Meningioma" | "Glioma" | "Awaiting Review";
type ProbabilityKey = "Glioma" | "Meningioma" | "Pituitary" | "No Tumor";

type ScanRecord = {
  id: string;
  predictionId?: number;
  date: string;
  status: ScanStatus;
  confidence: number;
  probabilities: Record<ProbabilityKey, number>;
  note: string;
  imagePath?: string | null;
  maskPath?: string | null;
  cropPath?: string | null;
  heatmapPath?: string | null;
  tumorAreaPercentage?: number | null;
  prescription?: {
    id: number;
    medication: string;
    dosage: string;
    notes?: string;
    createdAt: string;
  } | null;
};

const probabilityColors: Record<ProbabilityKey, string> = {
  Glioma: "#ef4444",
  Meningioma: "#f59e0b",
  Pituitary: "#f97316",
  "No Tumor": "#10b981",
};

type SelectedScanFile = {
  id: string;
  file: File;
  previewUrl: string | null;
};

/*
  DICOM files can't be rendered natively by the
  browser, so only JPG/PNG get a preview thumbnail.
*/
const getPreviewUrl = (file: File): string | null => {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const previewable = ["jpg", "jpeg", "png"];

  if (!previewable.includes(extension || "")) {
    return null;
  }

  return URL.createObjectURL(file);
};

/*
  Map an AI validation result into the timeline's
  ScanRecord shape so newly added scans render the
  same as the seeded history.
*/
const toScanRecord = (
  result: MRIValidationResponse,
  index: number
): ScanRecord => {
  const tumor = result.tumor_detected === true;

  const probabilities: Record<ProbabilityKey, number> = {
    Glioma: result.probabilities?.glioma ?? 0,
    Meningioma: result.probabilities?.meningioma ?? 0,
    Pituitary: result.probabilities?.pituitary ?? 0,
    "No Tumor": result.tumor_screening?.probabilities.no_tumor ?? 0,
  };

  const confidenceSource = result.confidence ?? result.tumor_screening?.confidence ?? 0;

  return {
    id: `SCAN-${Math.floor(900 + Math.random() * 100)}${index}`,
    date: new Date().toISOString().slice(0, 10),
    status: tumor
      ? result.tumor_type === "glioma"
        ? "Glioma"
        : result.tumor_type === "meningioma"
          ? "Meningioma"
          : "Pituitary"
      : "Normal",
    confidence: Math.round(confidenceSource * 100),
    probabilities,
    note: tumor
      ? `AI screening detected a ${result.tumor_type} with ${Math.round(confidenceSource * 100)}% confidence. Clinician review required.`
      : "AI screening found no tumor indicators. Standard follow-up workflow applies.",
    imagePath: result.images?.original?.path ?? null,
    maskPath: result.images?.mask?.path ?? null,
    cropPath: result.images?.crop?.path ?? null,
    heatmapPath:
      result.images?.gradcam?.path
      ?? result.images?.gradcam_heatmap?.path
      ?? null,
    tumorAreaPercentage: result.tumor_area_percentage ?? null,
  };
};

/*
  Renders a scan output image served from /uploads.
  Falls back to a neutral placeholder when the scan
  has no image (e.g. rejected or pre-DL-pipeline scans).
*/
const ScanImage = ({ path, alt }: { path?: string | null; alt: string }) => {
  if (!path) {
    return (
      <div className="mri-placeholder scan-image-empty">
        <FileImage size={22} />
        <span>Image not available</span>
      </div>
    );
  }

  return (
    <img
      className="scan-image"
      src={path}
      alt={alt}
      loading="lazy"
    />
  );
};

export function PatientRecordPage() {
  const { id } = useParams();
  const [patient, setPatient] =
    useState<PatientDetail | null>(null);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [selectedScanId, setSelectedScanId] = useState("");
  const [recordError, setRecordError] = useState("");
  
  
  
  
  

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    patientService
      .get(id)
      .then((detail) => {
        if (cancelled) {
          return;
        }

        setPatient(detail);
        setScans(detail.scans as ScanRecord[]);
        setSelectedScanId(detail.scans[0]?.id ?? "");
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setRecordError(
            err instanceof Error
              ? err.message
              : "Failed to load patient record."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const [scanPanelOpen, setScanPanelOpen] = useState(false);
  const [scanFiles, setScanFiles] = useState<SelectedScanFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [validationResults, setValidationResults] = useState<MRIValidationResponse[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  
  
  
  
  

  const selectedScan = useMemo(
    () => scans.find((scan) => scan.id === selectedScanId) ?? scans[0] ?? null,
    [scans, selectedScanId],
  );

  /*
    Compare mode: up to two scans picked from the
    timeline are rendered side by side with their
    images, probabilities and derived metrics.
  */
  const [compareIds, setCompareIds] = useState<string[]>([]);

    const toggleCompareScan = (scanId: string) => {
    setCompareIds((current) => {
      if (current.includes(scanId)) {
        return current.filter((entry) => entry !== scanId);
      }

      // Keep the two most recent picks.
      return [...current, scanId].slice(-2);
    });
  };

  const compareScans = useMemo(
    () =>
      compareIds
        .map((scanId) => scans.find((scan) => scan.id === scanId))
        .filter((scan): scan is ScanRecord => Boolean(scan)),
    [compareIds, scans],
  );

  const deltaLabel = (from: number, to: number) => {
    const delta = to - from;

    if (Math.abs(delta) < 0.01) {
      return "No change";
    }

    return `${delta > 0 ? "+" : ""}${delta.toFixed(1)}`;
  };

  const allFilesValidated =
    scanFiles.length > 0 &&
    scanFiles.every((item) =>
      validationResults.some(
        (result) =>
          result.filename === item.file.name &&
          result.status === "success"
      )
    );

  const hasRejectedFiles = validationResults.some(
    (result) => result.status === "rejected"
  );

  const handleExport = () => {
    window.print();
  };

  /*
    Generate the professional AI report (Groq-grounded
    narrative + PDF) for the currently selected scan.
  */
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportLink, setReportLink] = useState("");

  const handleGenerateReport = async () => {
    if (!selectedScan?.predictionId || reportBusy) {
      return;
    }

    setReportBusy(true);
    setReportError("");
    setReportLink("");

    try {
      const report =
        await patientService.generateReport(
          selectedScan.predictionId
        );

      setReportLink(report.pdfPath);
    } catch (err) {
      setReportError(
        err instanceof Error
          ? err.message
          : "Report generation failed."
      );
    } finally {
      setReportBusy(false);
    }
  };

  const createFileId = (file: File) => {
    return `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`;
  };

  const addScanFiles = (incomingFiles: FileList | File[]) => {
    const validFiles = Array.from(incomingFiles).filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      return ["jpg", "jpeg", "png", "dcm"].includes(extension || "");
    });

    setScanFiles((current) => {
      const existingKeys = new Set(current.map((item) => `${item.file.name}-${item.file.size}-${item.file.lastModified}`));
      const newFiles = validFiles.filter((file) => !existingKeys.has(`${file.name}-${file.size}-${file.lastModified}`));
      const combined = [
        ...current,
        ...newFiles.map((file) => ({
          id: createFileId(file),
          file,
          previewUrl: getPreviewUrl(file),
        })),
      ];

      combined.slice(10).forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });

      return combined.slice(0, 10);
    });

    setValidationResults([]);
  };

  const removeScanFile = (fileId: string) => {
    setScanFiles((current) => {
      const removed = current.find((item) => item.id === fileId);

      if (removed?.previewUrl) {
        URL.revokeObjectURL(removed.previewUrl);
      }

      return current.filter((item) => item.id !== fileId);
    });

    setValidationResults([]);
  };

  const handleReuploadScan = (filename: string) => {
    const target = scanFiles.find((item) => item.file.name === filename);

    if (!target) {
      return;
    }

    setReplaceTargetId(target.id);
    replaceInputRef.current?.click();
  };

  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const handleReplaceScanFile = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selected = event.target.files?.[0];

    event.target.value = "";

    if (!selected || !replaceTargetId) {
      setReplaceTargetId(null);
      return;
    }

    const extension = selected.name.split(".").pop()?.toLowerCase();

    if (!["jpg", "jpeg", "png", "dcm"].includes(extension || "")) {
      setReplaceTargetId(null);
      return;
    }

    setScanFiles((current) =>
      current.map((item) => {
        if (item.id !== replaceTargetId) {
          return item;
        }

        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }

        return {
          id: createFileId(selected),
          file: selected,
          previewUrl: getPreviewUrl(selected),
        };
      })
    );

    setReplaceTargetId(null);
    setValidationResults([]);
    setTestOpen(false);
  };

  const handleRemoveScanByName = (filename: string) => {
    const target = scanFiles.find((item) => item.file.name === filename);

    if (!target) {
      return;
    }

    removeScanFile(target.id);

    setValidationResults((current) =>
      current.filter((result) => result.filename !== filename)
    );

    if (scanFiles.length === 1) {
      setTestOpen(false);
    }
  };

  /*
    Append every validated file to the scan history
    timeline as a new scan entry.
  */
  const addValidatedScansToTimeline = () => {
    if (!allFilesValidated) {
      return;
    }

    const newScans = validationResults
      .filter((result) => result.status === "success")
      .map((result, index) => toScanRecord(result, index));

    setScans((current) => [...newScans, ...current]);
    setSelectedScanId(newScans[0]?.id ?? selectedScanId);

    scanFiles.forEach((item) => {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
    });

    setScanFiles([]);
    setValidationResults([]);
    setScanPanelOpen(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main patient-record-page">
        <header className="dashboard-header compact-header">
          <div>
            <p className="dashboard-eyebrow">PATIENT RECORD</p>
            <h1>
              {patient?.name ??
                (recordError ? "Patient Not Found" : "Loading…")}
            </h1>
          </div>

          <div className="patient-record-actions">
            <button type="button" className="secondary-button" onClick={() => setScanPanelOpen((open) => !open)}>
              <Plus size={15} />
              New Scan
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={handleGenerateReport}
              disabled={!selectedScan?.predictionId || reportBusy}
              title={
                selectedScan?.predictionId
                  ? "Generate the AI-assisted PDF report for the selected scan"
                  : "Select a scan first"
              }
            >
              <FileText size={15} />
              {reportBusy ? "Generating…" : "Generate AI Report"}
            </button>
            <button type="button" className="secondary-button" onClick={handleExport}>
              <Download size={15} />
              Export PDF Report
            </button>
          </div>
        </header>

        {/* NEW SCAN PANEL */}
        {scanPanelOpen && (
          <section className="panel-card patient-directory-panel new-scan-panel">
            <div className="patient-form-header">
              <div>
                <p className="section-label">NEW SCAN</p>
                <h2>Add MRI Scan</h2>
                <p className="scan-panel-intro">
                  Attach MRI images, run the AI validation test, and validated
                  scans will be added to the history timeline.
                </p>
              </div>

              <button
                type="button"
                className="secondary-action small-action"
                onClick={() => setScanPanelOpen(false)}
              >
                <X size={16} />
                Close
              </button>
            </div>

            <div
              className={`drop-zone ${dragActive ? "drag-active" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                addScanFiles(event.dataTransfer.files);
              }}
            >
              <div className="upload-cloud">
                <UploadIcon size={34} />
              </div>

              <h3>Drag &amp; Drop MRI files here</h3>
              <span className="or-text">or</span>

              <button
                type="button"
                className="browse-button"
                onClick={() => fileInputRef.current?.click()}
              >
                Browse MRI Files
              </button>

              <p className="supported-text">
                Supported formats: JPG, JPEG, PNG, DICOM (up to 10 files)
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.dcm"
                multiple
                hidden
                onChange={(event) => {
                  if (event.target.files) {
                    addScanFiles(event.target.files);
                  }
                  event.target.value = "";
                }}
              />

              <input
                ref={replaceInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.dcm"
                hidden
                onChange={handleReplaceScanFile}
              />
            </div>

            <div className="selected-files-header">
              <div>
                Selected Files <span>({scanFiles.length} / 10)</span>
              </div>

              {scanFiles.length > 0 && (
                <button
                  type="button"
                  className="remove-all-button"
                  onClick={() => {
                    scanFiles.forEach((item) => {
                      if (item.previewUrl) {
                        URL.revokeObjectURL(item.previewUrl);
                      }
                    });

                    setScanFiles([]);
                    setValidationResults([]);
                  }}
                >
                  <X size={14} /> Deselect All
                </button>
              )}
            </div>

            <div className="selected-files">
              {scanFiles.length === 0 ? (
                <div className="empty-files">
                  <FileImage size={20} />
                  <span>No MRI files selected yet.</span>
                </div>
              ) : (
                scanFiles.map((item) => (
                  <div className="file-row" key={item.id}>
                    {item.previewUrl ? (
                      <img
                        className="file-preview"
                        src={item.previewUrl}
                        alt={item.file.name}
                      />
                    ) : (
                      <div className="file-icon">
                        <FileImage size={18} />
                      </div>
                    )}

                    <div className="file-information">
                      <strong>{item.file.name}</strong>
                      <span>
                        {(item.file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>

                    <button
                      type="button"
                      className="remove-file-button"
                      onClick={() => removeScanFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {scanFiles.length > 0 && (
              <div className="test-files-row">
                <button
                  type="button"
                  className="test-files-button"
                  onClick={() => setTestOpen(true)}
                  disabled={testOpen}
                >
                  {testOpen ? (
                    <Loader2 size={14} className="spin" />
                  ) : (
                    <ScanSearch size={14} />
                  )}
                  {testOpen ? "Testing…" : "Test Files"}
                </button>

                {hasRejectedFiles && (
                  <span className="test-files-hint danger-text">
                    {validationResults.filter((r) => r.status === "rejected").length}{" "}
                    file(s) rejected — re-upload or remove them, then test again
                  </span>
                )}

                {!hasRejectedFiles && !allFilesValidated && (
                  <span className="test-files-hint">
                    Run the AI validation test before adding scans
                  </span>
                )}

                {allFilesValidated && (
                  <span className="test-files-hint success-text">
                    All files validated — ready to add to the timeline
                  </span>
                )}

                <button
                  type="button"
                  className="primary-action small-action add-scans-button"
                  disabled={!allFilesValidated}
                  onClick={addValidatedScansToTimeline}
                >
                  <CheckCircle2 size={15} />
                  Add to Scan History
                </button>
              </div>
            )}

            <ValidationResultsPanel
              results={validationResults}
              onReupload={handleReuploadScan}
              onRemove={handleRemoveScanByName}
            />
          </section>
        )}

        <section className="patient-hero card-surface">
          <div className="patient-meta-grid">
            <div className="meta-item">
              <span className="meta-label">Patient ID</span>
              <strong>{id ?? patient?.id ?? "—"}</strong>
            </div>
            <div className="meta-item">
              <span className="meta-label">Age</span>
              <strong>{patient?.age ?? "—"}</strong>
            </div>
            <div className="meta-item">
              <span className="meta-label">Gender</span>
              <strong>{patient?.gender ?? "—"}</strong>
            </div>
            <div className="meta-item">
              <span className="meta-label">Assigned Doctor</span>
              <strong>{patient?.assignedDoctor || "—"}</strong>
            </div>
            <div className="meta-item note-column">
              <span className="meta-label">Clinical Notes</span>
              <strong>{patient?.clinicalNotes || "—"}</strong>
            </div>
          </div>
        </section>

        <section className="record-view-grid">
          <div className="card-surface">
            <div className="panel-header">
              <div>
                <p className="section-label">SCANS</p>
                <h2>Scan History Timeline</h2>
              </div>
            </div>

            <div className="timeline-list">
              {recordError && (
                <p className="table-empty-state">{recordError}</p>
              )}

              {!recordError && scans.length === 0 && (
                <p className="table-empty-state">
                  No scans yet. Add a scan to start the history timeline.
                </p>
              )}

              {scans.map((scan) => (
                <button
                  type="button"
                  key={scan.id}
                  className={`timeline-item ${selectedScan.id === scan.id ? "active" : ""}`}
                  onClick={() => setSelectedScanId(scan.id)}
                >
                  <div className="timeline-marker" />
                  <div className="timeline-content">
                    <div className="timeline-topline">
                      <span className="timeline-date"><CalendarDays size={13} /> {formatLocalTime(scan.date)}</span>
                      <span className={`status-badge ${scan.status === "Normal" ? "normal" : scan.status === "Glioma" ? "critical" : scan.status === "Meningioma" || scan.status === "Pituitary" ? "warning" : "watch"}`}>
                        {scan.status}
                      </span>
                    </div>
                    <div className="timeline-meta">
                      <span>{scan.id}</span>
                      <span>{scan.confidence}% confidence</span>
                    </div>
                  </div>
                  <span
                    role="button"
                    tabIndex={0}
                    className={`compare-toggle ${compareIds.includes(scan.id) ? "active" : ""}`}
                    title="Compare this scan"
                    aria-pressed={compareIds.includes(scan.id)}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleCompareScan(scan.id);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        event.stopPropagation();
                        toggleCompareScan(scan.id);
                      }
                    }}
                  >
                    <GitCompare size={14} />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="card-surface">
            <div className="panel-header">
              <div>
                <p className="section-label">DIAGNOSTIC REVIEW</p>
                <h2>Comparative Scan Analysis</h2>
              </div>

              {selectedScan && (
                <span className="selected-scan-label">
                  Viewing {selectedScan.id}
                </span>
              )}
            </div>

            {reportError && (
              <p className="form-error" role="alert">
                {reportError}
              </p>
            )}

            {reportLink && (
              <div className="report-link-row">
                <FileText size={15} />
                <span>Report generated —</span>
                <a
                  href={reportLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open PDF
                </a>
              </div>
            )}

            <div className="comparison-layout">
              <div className="image-comparison-panel">
                <div className="image-label">Original MRI</div>
                <ScanImage path={selectedScan?.imagePath} alt="Original MRI" />
              </div>

              <div className="image-comparison-panel">
                <div className="image-label">Grad-CAM Heatmap</div>
                <ScanImage path={selectedScan?.heatmapPath} alt="Grad-CAM heatmap" />
              </div>

              <div className="image-comparison-panel">
                <div className="image-label">Tumor Mask</div>
                <ScanImage path={selectedScan?.maskPath} alt="Tumor segmentation mask" />
              </div>

              <div className="image-comparison-panel">
                <div className="image-label">Tumor Crop</div>
                <ScanImage path={selectedScan?.cropPath} alt="Tumor crop" />
              </div>
            </div>

            {selectedScan && (
              <div className="probability-panel">
                <div className="probability-header">
                  <span>AI Probability Breakdown</span>
                  <strong>{selectedScan.confidence}%</strong>
                </div>

                {(Object.keys(selectedScan.probabilities) as ProbabilityKey[]).map((key) => (
                  <div key={key} className="probability-row">
                    <div className="probability-label-row">
                      <span>{key}</span>
                      <span>{Math.round(selectedScan.probabilities[key] * 100)}%</span>
                    </div>
                    <div className="probability-track">
                      <span
                        className="probability-fill"
                          style={{ width: `${selectedScan.probabilities[key] * 100}%`, background: probabilityColors[key] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* COMPARE SCANS PANEL */}
        {compareScans.length > 0 && (
          <section className="card-surface scan-compare-panel">
            <div className="panel-header">
              <div>
                <p className="section-label">COMPARATIVE HISTORY</p>
                <h2>Scan Comparison</h2>
              </div>

              <button
                type="button"
                className="secondary-action small-action"
                onClick={() => setCompareIds([])}
              >
                <X size={16} />
                Clear Comparison
              </button>
            </div>

            <p className="compare-hint">
              {compareScans.length === 1
                ? "Pick one more scan in the timeline (compare icon) to compare them side by side."
                : "Two scans selected — differences are highlighted below."}
            </p>

            <div className={`compare-grid compare-${compareScans.length}`}>
              {compareScans.map((scan, index) => {
                const other = compareScans.find(
                  (entry) => entry.id !== scan.id,
                );

                return (
                  <div className="compare-column" key={scan.id}>
                    <div className="compare-column-header">
                      <strong>{scan.id}</strong>
                      <span className={`status-badge ${scan.status === "Normal" ? "normal" : scan.status === "Glioma" ? "critical" : scan.status === "Meningioma" || scan.status === "Pituitary" ? "warning" : "watch"}`}>
                        {scan.status}
                      </span>
                    </div>

                    <dl className="compare-facts">
                      <div>
                        <dt>Scan Date</dt>
                        <dd>{formatLocalTime(scan.date)}</dd>
                      </div>
                      <div>
                        <dt>Confidence</dt>
                        <dd>
                          {scan.confidence}%
                          {other && (
                            <span className={`compare-delta ${scan.confidence - other.confidence >= 0 ? "positive" : "negative"}`}>
                              {deltaLabel(other.confidence, scan.confidence)}
                            </span>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>Tumor Area</dt>
                        <dd>
                          {scan.tumorAreaPercentage != null
                            ? `${scan.tumorAreaPercentage}%`
                            : "—"}
                          {other &&
                            scan.tumorAreaPercentage != null &&
                            other.tumorAreaPercentage != null && (
                              <span className={`compare-delta ${scan.tumorAreaPercentage - other.tumorAreaPercentage <= 0 ? "positive" : "negative"}`}>
                                {deltaLabel(other.tumorAreaPercentage, scan.tumorAreaPercentage)}
                              </span>
                            )}
                        </dd>
                      </div>
                    </dl>

                    <div className="compare-images">
                      <div className="image-comparison-panel">
                        <div className="image-label">Original MRI</div>
                        <ScanImage path={scan.imagePath} alt={`${scan.id} original MRI`} />
                      </div>
                      <div className="image-comparison-panel">
                        <div className="image-label">Tumor Mask</div>
                        <ScanImage path={scan.maskPath} alt={`${scan.id} tumor mask`} />
                      </div>
                      <div className="image-comparison-panel">
                        <div className="image-label">Grad-CAM Heatmap</div>
                        <ScanImage path={scan.heatmapPath} alt={`${scan.id} heatmap`} />
                      </div>
                      <div className="image-comparison-panel">
                        <div className="image-label">Tumor Crop</div>
                        <ScanImage path={scan.cropPath} alt={`${scan.id} tumor crop`} />
                      </div>
                    </div>

                    <div className="compare-probabilities">
                      {(Object.keys(scan.probabilities) as ProbabilityKey[]).map((key) => (
                        <div key={key} className="probability-row">
                          <div className="probability-label-row">
                            <span>{key}</span>
                            <span>
                              {Math.round(scan.probabilities[key] * 100)}%
                              {index > 0 && other && (
                                <span className={`compare-delta ${scan.probabilities[key] - other.probabilities[key] >= 0 ? "positive" : "negative"}`}>
                                  {deltaLabel(other.probabilities[key] * 100, scan.probabilities[key] * 100)}
                                </span>
                              )}
                            </span>
                          </div>
                          <div className="probability-track">
                            <span
                              className="probability-fill"
                              style={{ width: `${scan.probabilities[key] * 100}%`, background: probabilityColors[key] }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="compare-note">{scan.note}</p>

                    {scan.prescription && (
                      <div className="compare-prescription" style={{ marginTop: "12px", padding: "12px", background: "var(--slate-50)", borderLeft: "4px solid var(--green-600)", borderRadius: "4px" }}>
                        <h4 style={{ margin: "0 0 4px 0", fontSize: "13px", color: "var(--green-700)" }}>Doctor's Prescription</h4>
                        <div style={{ fontSize: "13px", color: "var(--slate-800)" }}>
                          <strong>Rx:</strong> {scan.prescription.medication} ({scan.prescription.dosage})
                        </div>
                        {scan.prescription.notes && (
                          <div style={{ fontSize: "12px", color: "var(--slate-600)", marginTop: "4px" }}>
                            {scan.prescription.notes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* VALIDATION TEST MODAL */}
        {testOpen && (
          <ValidationTestModal
            files={scanFiles}
            onClose={() => setTestOpen(false)}
            onFinished={setValidationResults}
            onReupload={handleReuploadScan}
            onRemove={handleRemoveScanByName}
            patientId={patient?.id?.toString()}
          />
        )}
      </main>
    </div>
  );
}









