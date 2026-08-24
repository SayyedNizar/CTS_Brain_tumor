import { Sidebar } from "../components/layout/Sidebar";
import {
  ValidationResultsPanel,
  ValidationTestModal,
} from "../components/validation/ValidationUI";

import {
  ArrowLeft,
  ArrowDownUp,
  CalendarDays,
  CheckCircle2,
  FileImage,
  Filter,
  Flame,
  History,
  ImageOff,
  Layers,
  Loader2,
  RotateCcw,
  Save,
  ScanSearch,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import type { MRIValidationResponse } from "../types";

type SelectedFile = {
  id: string;
  file: File;
  previewUrl: string | null;
};

type Classification =
  | "Glioma"
  | "Meningioma"
  | "Pituitary"
  | "No Tumor"
  | "Rejected";

type SortMode =
  | "confidence-desc"
  | "confidence-asc"
  | "patient-asc";

type SavedBatch = {
  id: string;
  savedAt: string;
  scans: {
    patient: string;
    filename: string;
    classification: Classification;
    confidence: number;
    tumorAreaPercentage: number;
    images: MRIValidationResponse["images"];
  }[];
};

const MAX_FILES = 50;

/*
  The patient identity comes from the filename
  (unique patient ID or patient name), e.g.
  "PT-2048_scan1.jpg" or "John_Doe_01.jpg".
*/
const patientFromFilename = (filename: string) =>
  filename.replace(/\.[^.]+$/, "");

const classify = (result: MRIValidationResponse): Classification => {
  if (result.status === "rejected") {
    return "Rejected";
  }

  if (result.tumor_detected !== true) {
    return "No Tumor";
  }

  if (result.tumor_type === "glioma") return "Glioma";
  if (result.tumor_type === "meningioma") return "Meningioma";
  return "Pituitary";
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

const loadSavedBatches = (): SavedBatch[] =>
  JSON.parse(localStorage.getItem("brain_mri_batch_scans") || "[]");

export function UploadBatchPage() {
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [validationResults, setValidationResults] = useState<MRIValidationResponse[]>([]);

  const [analyzing, setAnalyzing] = useState(false);
  const [batchResults, setBatchResults] = useState<MRIValidationResponse[] | null>(null);
  const [expandedPatient, setExpandedPatient] = useState<string | null>(null);

  const [filter, setFilter] = useState<Classification | "All">("All");
  const [sortMode, setSortMode] = useState<SortMode>("confidence-desc");
  const [patientQuery, setPatientQuery] = useState("");

  const [savedBatches, setSavedBatches] = useState<SavedBatch[]>(loadSavedBatches);
  const [expandedBatchId, setExpandedBatchId] = useState<string | null>(null);
  const [viewImagesFor, setViewImagesFor] = useState<{ filename: string; images: MRIValidationResponse["images"] } | null>(null);
  const [saveMessage, setSaveMessage] = useState("");

  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  useEffect(() => {
    if (!saveMessage) {
      return;
    }

    const timer = window.setTimeout(() => setSaveMessage(""), 4000);
    return () => window.clearTimeout(timer);
  }, [saveMessage]);

  const createFileId = (file: File) => {
    return `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`;
  };

  const releasePreviews = (list: SelectedFile[]) => {
    list.forEach((item) => {
      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
    });
  };

  const addFiles = (incomingFiles: FileList | File[]) => {
    const validFiles = Array.from(incomingFiles).filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      return ["jpg", "jpeg", "png", "dcm"].includes(extension || "");
    });

    setFiles((current) => {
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

      releasePreviews(combined.slice(MAX_FILES));
      return combined.slice(0, MAX_FILES);
    });

    setValidationResults([]);
    setBatchResults(null);
  };

  const removeFile = (id: string) => {
    setFiles((current) => {
      const removed = current.find((item) => item.id === id);

      if (removed?.previewUrl) {
        URL.revokeObjectURL(removed.previewUrl);
      }

      return current.filter((item) => item.id !== id);
    });

    setValidationResults([]);
    setBatchResults(null);
  };

  const removeAll = () => {
    releasePreviews(files);
    setFiles([]);
    setValidationResults([]);
    setBatchResults(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleReupload = (filename: string) => {
    const target = files.find((item) => item.file.name === filename);

    if (!target) {
      return;
    }

    setReplaceTargetId(target.id);
    replaceInputRef.current?.click();
  };

  const handleReplaceFile = (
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

    setFiles((current) =>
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
    setBatchResults(null);
    setTestOpen(false);
  };

  const handleRemoveByName = (filename: string) => {
    const target = files.find((item) => item.file.name === filename);

    if (!target) {
      return;
    }

    removeFile(target.id);

    setValidationResults((current) =>
      current.filter((result) => result.filename !== filename)
    );

    if (files.length === 1) {
      setTestOpen(false);
    }
  };


  const rows = (batchResults ?? []).map((result) => ({
    result,
    patient: patientFromFilename(result.filename),
    classification: classify(result),
    confidence: Math.round(
      (result.confidence ??
        result.tumor_screening?.confidence ??
        0) * 100
    ),
  }));

  const visibleRows = rows
    .filter((row) => filter === "All" || row.classification === filter)
    .filter((row) =>
      patientQuery.trim()
        ? row.patient.toLowerCase().includes(patientQuery.trim().toLowerCase())
        : true
    )
    .sort((a, b) => {
      if (sortMode === "confidence-desc") return b.confidence - a.confidence;
      if (sortMode === "confidence-asc") return a.confidence - b.confidence;
      return a.patient.localeCompare(b.patient);
    });

  const saveBatch = () => {
    if (!batchResults?.length) {
      return;
    }

    const batch: SavedBatch = {
      id: `BATCH-${Date.now()}`,
      savedAt: new Date().toISOString(),
      scans: batchResults.map((result) => ({
        patient: patientFromFilename(result.filename),
        filename: result.filename,
        classification: classify(result),
        confidence: Math.round(
          (result.confidence ??
            result.tumor_screening?.confidence ??
            0) * 100
        ),
        tumorAreaPercentage: result.tumor_area_percentage ?? 0,
        images: result.images,
      })),
    };

    const updated = [batch, ...savedBatches];

    localStorage.setItem(
      "brain_mri_batch_scans",
      JSON.stringify(updated)
    );

    setSavedBatches(updated);
    setSaveMessage(
      `Batch saved — ${batch.scans.length} scan(s) added to the batch history.`
    );
  };

  const startNewBatch = () => {
    releasePreviews(files);
    setFiles([]);
    setValidationResults([]);
    setBatchResults(null);
    setExpandedPatient(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const deleteBatch = (batchId: string) => {
    const updated = savedBatches.filter((batch) => batch.id !== batchId);

    localStorage.setItem(
      "brain_mri_batch_scans",
      JSON.stringify(updated)
    );

    setSavedBatches(updated);

    if (expandedBatchId === batchId) {
      setExpandedBatchId(null);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main upload-main batch-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">BATCH PROCESSING</p>
            <h1>Batch Scan</h1>
          </div>

          <button type="button" className="secondary-action small-action" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        </header>

        {/* ===== BIG NAMING NOTE ===== */}
        <section className="batch-naming-note" role="note">
          <div className="batch-naming-icon">
            <Flame size={28} />
          </div>

          <div>
            <strong>CRITICAL: FILE NAMING RULES</strong>

            <p>
              Please rename your files correctly before uploading:
            </p>
            <ul style={{ margin: "8px 0 16px 24px", lineHeight: "1.6" }}>
              <li>Use the <strong>Patient ID with Patient Name</strong> in the filename (e.g., <code>PT-2048_John_Doe.jpg</code>).</li>
              <li><strong>Why?</strong> The final output report is generated using exactly what you name the file. The system automatically groups scans into reports based on the filename.</li>
              <li><strong>Double-check your filenames!</strong> Incorrect names will cause scans to be assigned to the wrong patient.</li>
            </ul>
          </div>
        </section>

        {/* ===== UPLOAD CARD ===== */}
        <section className="upload-card">
          <div className="upload-heading">
            <div>
              <p className="section-label">MRI DATASET</p>
              <h2>Clinical Batch Intake</h2>
              <p>Select up to {MAX_FILES} MRI studies named by patient.</p>
            </div>

            <div className="batch-limit">{files.length} / {MAX_FILES}</div>
          </div>

          <div
            className={`drop-zone ${dragActive ? "drag-active" : ""}`}
            onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragActive(false);
              addFiles(event.dataTransfer.files);
            }}
          >
            <div className="upload-cloud"><Upload size={34} /></div>
            <h3>Drag &amp; Drop MRI files here</h3>
            <span className="or-text">or</span>
            <button type="button" className="browse-button" onClick={() => fileInputRef.current?.click()}>
              Browse MRI Files
            </button>
            <p className="supported-text">Supported formats: JPG, JPEG, PNG, DICOM</p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.dcm"
              multiple
              hidden
              onChange={(event) => {
                if (event.target.files) {
                  addFiles(event.target.files);
                }
                event.target.value = "";
              }}
            />

            <input
              ref={replaceInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.dcm"
              hidden
              onChange={handleReplaceFile}
            />
          </div>

          <div className="selected-files-header">
            <div>Selected Files <span>({files.length} / {MAX_FILES})</span></div>

            {files.length > 0 && (
              <div className="selected-files-actions">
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

                <button type="button" className="remove-all-button" onClick={removeAll}>
                  <Trash2 size={14} /> Deselect All
                </button>
              </div>
            )}
          </div>

          <div className="selected-files">
            {files.length === 0 ? (
              <div className="empty-files"><FileImage size={20} /><span>No MRI files selected yet.</span></div>
            ) : (
              files.map((item) => (
                <div className="file-row" key={item.id}>
                  {item.previewUrl ? (
                    <img className="file-preview" src={item.previewUrl} alt={item.file.name} />
                  ) : (
                    <div className="file-icon"><FileImage size={18} /></div>
                  )}

                  <div className="file-information">
                    <strong>{item.file.name}</strong>
                    <span>
                      {(item.file.size / 1024 / 1024).toFixed(2)} MB ·{" "}
                      Patient: {patientFromFilename(item.file.name)}
                    </span>
                  </div>

                  <button type="button" className="remove-file-button" onClick={() => removeFile(item.id)} aria-label={`Remove ${item.file.name}`}>
                    <X size={16} />
                  </button>
                </div>
              ))
            )}
          </div>

          <ValidationResultsPanel
            results={validationResults}
            onReupload={handleReupload}
            onRemove={handleRemoveByName}
          />

          {validationResults.length > 0 && validationResults.length === files.length && (
            <div className="upload-actions">
              <span className="batch-hint">
                All files validated. You can now analyze the batch.
              </span>

              <button
                type="button"
                className="upload-batch-button"
                disabled={analyzing}
                onClick={() => {
                  setAnalyzing(true);
                  // Since files are already tested, just move validationResults to batchResults
                  setTimeout(() => {
                    setBatchResults(validationResults);
                    setFilter("All");
                    setSortMode("confidence-desc");
                    setPatientQuery("");
                    setAnalyzing(false);
                  }, 500); // slight delay for UX
                }}
              >
                {analyzing ? (
                  <>
                    <Loader2 size={16} className="spin" /> Analyzing Batch…
                  </>
                ) : (
                  <>
                    <Layers size={16} /> Analyze Batch
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        {/* ===== TEMP BATCH RESULTS VIEW ===== */}
        {batchResults && (
          <section className="panel-card batch-results-panel">
            <div className="validation-results-header">
              <div>
                <p className="section-label">BATCH RESULTS</p>
                <h2>Analysed Batch Results</h2>
                <p className="batch-results-sub">
                  Filter and sort the analyzed scans, inspect the images, then
                  save the batch. Nothing is stored until you save.
                </p>
              </div>

              <div className="batch-results-actions">
                <button type="button" className="secondary-action small-action" onClick={startNewBatch}>
                  <RotateCcw size={15} />
                  Start New Batch
                </button>

                <button
                  type="button"
                  className="primary-action small-action"
                  onClick={saveBatch}
                >
                  <Save size={15} />
                  Save Batch Scans
                </button>
              </div>
            </div>

            {saveMessage && (
              <div className="upload-success">
                <CheckCircle2 size={19} />
                <div>
                  <strong>{saveMessage}</strong>
                </div>
              </div>
            )}

            <div className="toolbar-row batch-toolbar">
              <div className="search-field">
                <Filter size={16} />
                <input
                  type="text"
                  value={patientQuery}
                  onChange={(event) => setPatientQuery(event.target.value)}
                  placeholder="Filter by patient name / ID"
                />
              </div>

              <select
                className="batch-select"
                value={filter}
                onChange={(event) => setFilter(event.target.value as Classification | "All")}
              >
                <option value="All">All Classifications</option>
                <option value="Glioma">Glioma</option>
                <option value="Meningioma">Meningioma</option>
                <option value="Pituitary">Pituitary</option>
                <option value="No Tumor">No Tumor</option>
                <option value="Rejected">Rejected</option>
              </select>

              <div className="filter-chip sort-chip">
                <ArrowDownUp size={14} />
                <select
                  className="batch-select inline-select"
                  value={sortMode}
                  onChange={(event) => setSortMode(event.target.value as SortMode)}
                >
                  <option value="confidence-desc">Confidence: High → Low</option>
                  <option value="confidence-asc">Confidence: Low → High</option>
                  <option value="patient-asc">Patient: A → Z</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Filename</th>
                    <th>Tumor Classification</th>
                    <th>AI Confidence</th>
                    <th>Tumor Area</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleRows.map((row) => (
                    <BatchResultRow
                      key={row.result.filename}
                      row={row}
                      expanded={expandedPatient === row.result.filename}
                      onToggle={() =>
                        setExpandedPatient(
                          expandedPatient === row.result.filename
                            ? null
                            : row.result.filename
                        )
                      }
                    />
                  ))}

                  {visibleRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="batch-empty-row">
                        No scans match the current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ===== SAVED BATCH HISTORY ===== */}
        <section className="panel-card batch-history-panel">
          <div className="panel-header">
            <div>
              <p className="section-label">BATCH HISTORY</p>
              <h2>Saved Batch Timeline</h2>
            </div>

            <History size={21} />
          </div>

          {savedBatches.length === 0 ? (
            <div className="empty-files">
              <History size={20} />
              <span>No saved batches yet. Analyze a batch and save it to see it here.</span>
            </div>
          ) : (
            <div className="timeline-list">
              {savedBatches.map((batch) => (
                <div key={batch.id} className="batch-history-group">
                  <button
                    type="button"
                    className={`timeline-item batch-toggle ${expandedBatchId === batch.id ? "active" : ""}`}
                    onClick={() =>
                      setExpandedBatchId(
                        expandedBatchId === batch.id ? null : batch.id
                      )
                    }
                  >
                    <div className="timeline-marker" />

                    <div className="timeline-content">
                      <div className="timeline-topline">
                        <span className="timeline-date">
                          <CalendarDays size={13} />
                          {new Date(batch.savedAt).toLocaleString()}
                        </span>

                        <span className="status-badge watch">
                          {batch.scans.length} scans
                        </span>
                      </div>

                      <div className="timeline-meta">
                        <span>{batch.id}</span>
                        <span>
                          {
                            batch.scans.filter((s) => s.classification !== "Rejected" && s.classification !== "No Tumor").length
                          } tumor ·{" "}
                          {
                            batch.scans.filter((s) => s.classification === "No Tumor").length
                          } normal ·{" "}
                          {
                            batch.scans.filter((s) => s.classification === "Rejected").length
                          } rejected
                        </span>
                      </div>
                    </div>
                  </button>

                  {expandedBatchId === batch.id && (
                    <div className="batch-history-scans table-wrap" style={{ marginTop: '16px' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>PATIENT</th>
                            <th>FILENAME</th>
                            <th>TUMOR CLASSIFICATION</th>
                            <th>AI CONFIDENCE</th>
                            <th>TUMOR AREA</th>
                            <th>ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {batch.scans.map((scan) => (
                            <tr key={scan.filename}>
                              <td style={{ fontWeight: '600' }}>{scan.patient}</td>
                              <td>{scan.filename}</td>
                              <td>
                                <span
                                  className={`status-badge ${
                                    scan.classification === "Rejected"
                                      ? "critical"
                                      : scan.classification === "No Tumor"
                                        ? "normal"
                                        : "warning"
                                  }`}
                                >
                                  {scan.classification}
                                </span>
                              </td>
                              <td>{scan.confidence}%</td>
                              <td>
                                {scan.classification !== "Rejected" && scan.classification !== "No Tumor"
                                  ? `${scan.tumorAreaPercentage.toFixed(4)}%`
                                  : "—"}
                              </td>
                              <td style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                  <button
                                    type="button"
                                    className="view-link"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setViewImagesFor({
                                        filename: scan.filename,
                                        images: scan.images,
                                      });
                                    }}
                                  >
                                    View Images
                                  </button>
                                </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', background: 'var(--white)' }}>
                        <button
                          type="button"
                          className="remove-all-button batch-delete"
                          onClick={() => deleteBatch(batch.id)}
                        >
                          <Trash2 size={14} /> Delete Batch
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* VALIDATION TEST MODAL */}
        {testOpen && (
          <ValidationTestModal
            files={files}
            onClose={() => setTestOpen(false)}
            onFinished={setValidationResults}
            onReupload={handleReupload}
            onRemove={handleRemoveByName}
          />
        )}

        {/* VIEW IMAGES MODAL */}
        {viewImagesFor && (
          <div className="validation-modal-overlay" onClick={() => setViewImagesFor(null)}>
            <div className="validation-modal" style={{ maxWidth: '900px' }} onClick={e => e.stopPropagation()}>
              <header className="validation-modal-header">
                <div>
                  <p className="section-label">SCAN IMAGES</p>
                  <h2>{viewImagesFor.filename}</h2>
                </div>
                <button type="button" className="validation-modal-close" onClick={() => setViewImagesFor(null)}>
                  <X size={18} />
                </button>
              </header>
              <div className="validation-modal-body" style={{ padding: '24px' }}>
                <div className="validation-images">
                  {viewImagesFor.images?.original && (
                    <figure className="validation-image">
                      <img src={viewImagesFor.images?.original?.path} alt="Original" loading="lazy" />
                      <figcaption><span>Original</span><em>{viewImagesFor.images?.original?.filename}</em></figcaption>
                    </figure>
                  )}
                  {viewImagesFor.images?.mask && (
                    <figure className="validation-image">
                      <img src={viewImagesFor.images?.mask?.path} alt="Mask" loading="lazy" />
                      <figcaption><span>Segmentation Mask</span><em>{viewImagesFor.images?.mask?.filename}</em></figcaption>
                    </figure>
                  )}
                  {viewImagesFor.images?.crop && (
                    <figure className="validation-image">
                      <img src={viewImagesFor.images?.crop?.path} alt="Crop" loading="lazy" />
                      <figcaption><span>Tumor Crop</span><em>{viewImagesFor.images?.crop?.filename}</em></figcaption>
                    </figure>
                  )}
                  {viewImagesFor.images?.gradcam && (
                    <figure className="validation-image">
                      <img src={viewImagesFor.images?.gradcam?.path} alt="Heatmap" loading="lazy" />
                      <figcaption><span>XAI Heatmap</span><em>{viewImagesFor.images?.gradcam?.filename}</em></figcaption>
                    </figure>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function BatchResultRow({
  row,
  expanded,
  onToggle,
}: {
  row: {
    result: MRIValidationResponse;
    patient: string;
    classification: Classification;
    confidence: number;
  };
  expanded: boolean;
  onToggle: () => void;
}) {
  const { result } = row;

  return (
    <>
      <tr>
        <td className="table-id">{row.patient}</td>
        <td>{result.filename}</td>
        <td>
          <span
            className={`status-badge ${
              row.classification === "Rejected"
                ? "critical"
                : row.classification === "No Tumor"
                  ? "normal"
                  : "warning"
            }`}
          >
            {row.classification}
          </span>
        </td>
        <td>{row.classification === "Rejected" ? "—" : `${row.confidence}%`}</td>
        <td>
          {result.tumor_area_percentage != null && result.tumor_detected
            ? `${result.tumor_area_percentage.toFixed(4)}%`
            : "—"}
        </td>
        <td>
          <button type="button" className="view-link" onClick={onToggle}>
            {expanded ? "Hide Images" : "View Images"}
          </button>
        </td>
      </tr>

      {expanded && (
        <tr className="batch-image-row">
          <td colSpan={6}>
            <div className="validation-images batch-images">
              <BatchImage
                label="Original Image"
                image={result.images?.original}
              />

              <BatchImage
                label="XAI Heatmap"
                image={result.images?.gradcam}
                placeholder="Heatmap available after backend Grad-CAM integration"
              />

              <BatchImage
                label="Tumor Mask"
                image={result.images?.mask}
              />

              <BatchImage
                label="Cropped Tumor (Segmentation)"
                image={result.images?.crop}
              />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function BatchImage({
  label,
  image,
  placeholder,
}: {
  label: string;
  image?: { path: string; filename: string };
  placeholder?: string;
}) {
  return (
    <figure className="validation-image">
      {image ? (
        <img
          src={image.path}
          alt={label}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="batch-image-placeholder">
          <ImageOff size={22} />
          <span>{placeholder ?? "Not available"}</span>
        </div>
      )}

      <figcaption>
        <span>{label}</span>
        <em>{image?.filename ?? "—"}</em>
      </figcaption>
    </figure>
  );
}





