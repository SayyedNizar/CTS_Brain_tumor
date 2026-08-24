import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Crosshair,
  FileImage,
  Loader2,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import { useEffect, useState } from "react";

import { predictionService } from "../../services/predictionService";
import type { MRIValidationResponse } from "../../types";

export type ValidationFile = {
  file: File;
  previewUrl: string | null;
};

type TestState = "pending" | "running" | "passed" | "failed";

type TestEntry = {
  filename: string;
  previewUrl: string | null;
  brainCheck: TestState;
  mriCheck: TestState;
  result: MRIValidationResponse | null;
};

// Outer components (modal/panel) receive filename-based handlers
type RejectedHandlers = {
  onReupload?: (filename: string) => void;
  onRemove?: (filename: string) => void;
};

// Cards receive handlers with the filename already bound
type CardActions = {
  onReupload?: () => void;
  onRemove?: () => void;
};

/**
 * Popup that validates selected files step by step:
 * 1. Is this an image of a brain?
 * 2. Is that image a brain MRI (not CT / photo / other)?
 *
 * The backend returns one combined verdict, so a pass
 * satisfies both stages; a fail stops at stage 1.
 */
export function ValidationTestModal({
  files,
  onClose,
  onFinished,
  onReupload,
  onRemove,
  patientId,
}: {
  files: ValidationFile[];
  onClose: () => void;
  onFinished: (results: MRIValidationResponse[]) => void;
  patientId?: string;
} & RejectedHandlers) {
  const [entries, setEntries] = useState<TestEntry[]>(() =>
    files.map((file) => ({
      filename: file.file.name,
      previewUrl: file.previewUrl,
      brainCheck: "pending",
      mriCheck: "pending",
      result: null,
    }))
  );

  const [running, setRunning] = useState(true);
  const [progress, setProgress] = useState(0);

  // Every file contributes two checks; a rejected
  // file's skipped MRI check still counts so the
  // bar always reaches 100%.
  const totalSteps = Math.max(files.length * 2, 1);
  const completedSteps = Math.round((progress / 100) * totalSteps);

  useEffect(() => {
    let cancelled = false;
    let doneSteps = 0;

    const advance = () => {
      doneSteps += 1;
      setProgress(Math.round((doneSteps / totalSteps) * 100));
    };

    const run = async () => {
      const collected: MRIValidationResponse[] = [];

      for (let index = 0; index < files.length; index += 1) {
        if (cancelled) {
          return;
        }

        setEntries((current) =>
          current.map((entry, i) =>
            i === index ? { ...entry, brainCheck: "running" } : entry
          )
        );

        const item = files[index];

        const result = await predictionService.validateAndScreenMRI(
          item.file,
          patientId
        );

        collected.push(result);

        const isBrainMRI =
          result.brain_mri_validation?.is_brain_mri === true;

        const stageDelay = 500;
        await new Promise((resolve) => setTimeout(resolve, stageDelay));

        if (cancelled) {
          return;
        }

        setEntries((current) =>
          current.map((entry, i) =>
            i === index
              ? {
                  ...entry,
                  brainCheck: isBrainMRI ? "passed" : "failed",
                  mriCheck: isBrainMRI ? "running" : "pending",
                  result: isBrainMRI ? null : result,
                }
              : entry
          )
        );

        advance();

        if (isBrainMRI) {
          await new Promise((resolve) => setTimeout(resolve, stageDelay));

          if (cancelled) {
            return;
          }

          setEntries((current) =>
            current.map((entry, i) =>
              i === index
                ? { ...entry, mriCheck: "passed", result }
                : entry
            )
          );

          advance();
        } else {
          // Rejected: the MRI check is skipped,
          // but still counts toward completion.
          advance();
        }
      }

      if (!cancelled) {
        setRunning(false);
        onFinished(collected);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (running) {
      return;
    }

    onClose();
  };

  // Close with the Escape key
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <div
      className="validation-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="MRI validation results"
      onClick={close}
    >
      <div
        className="validation-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="validation-modal-header">
          <div>
            <p className="section-label">AI VALIDATION</p>
            <h2>Image Validation Test</h2>
          </div>

          <button
            type="button"
            className="validation-modal-close"
            onClick={close}
            disabled={running}
            aria-label="Close validation results"
          >
            <X size={18} />
          </button>
        </header>

        <div className="validation-progress">
          <div className="validation-progress-info">
            <span>
              {running ? "Validating images…" : "Validation complete"}
            </span>

            <strong>{progress}%</strong>
          </div>

          <div className="validation-progress-track">
            <div
              className={`validation-progress-fill ${progress >= 100 ? "complete" : ""}`}
              style={{ width: `${progress}%` }}
            />
          </div>

          <span className="validation-progress-count">
            {completedSteps} / {totalSteps} checks completed
          </span>
        </div>

        <p className="validation-modal-intro">
          Each file is checked step by step — first whether it is a brain
          image, then whether it is a brain MRI scan. Files that fail are
          flagged as incorrect images and should not be uploaded.
        </p>

        <div className="validation-modal-body">
          {entries.map((entry, index) => (
            <ValidationTestCard
              key={`${entry.filename}-${index}`}
              entry={entry}
              onReupload={onReupload ? () => onReupload(entry.filename) : undefined}
              onRemove={onRemove ? () => {
                setEntries((current) => current.filter(e => e.filename !== entry.filename));
                onRemove(entry.filename);
              } : undefined}
            />
          ))}
        </div>

        <footer className="validation-modal-footer">
          <button
            type="button"
            className="secondary-action"
            onClick={close}
            disabled={running}
          >
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}

/**
 * On-page panel listing the validation outcome
 * for every processed file.
 */
export function ValidationResultsPanel({
  results,
  onReupload,
  onRemove,
}: {
  results: MRIValidationResponse[];
} & RejectedHandlers) {
  if (results.length === 0) {
    return null;
  }

  return (
    <section className="validation-results-panel">
      <div className="validation-results-header">
        <div>
          <p className="section-label">AI VALIDATION</p>
          <h2>Validation &amp; Screening Results</h2>
        </div>

        <div className="validation-summary">
          <span className="validation-summary-chip valid">
            {results.filter((r) => r.status === "success").length} validated
          </span>
          <span className="validation-summary-chip rejected">
            {results.filter((r) => r.status === "rejected").length} rejected
          </span>
        </div>
      </div>

      {results.map((result, index) => (
        <ValidationResultCard
          key={`${result.filename}-${index}`}
          result={result}
          onReupload={onReupload ? () => onReupload(result.filename) : undefined}
          onRemove={onRemove ? () => onRemove(result.filename) : undefined}
        />
      ))}
    </section>
  );
}

function ValidationTestCard({
  entry,
  onReupload,
  onRemove,
}: {
  entry: TestEntry;
} & CardActions) {
  const done =
    entry.brainCheck !== "pending" && entry.brainCheck !== "running";
  const rejected = entry.brainCheck === "failed";

  return (
    <article
      className={`validation-test-card ${done ? (rejected ? "failed" : "passed") : ""}`}
    >
      <header className="validation-test-header">
        {entry.previewUrl ? (
          <img
            className="validation-test-thumb"
            src={entry.previewUrl}
            alt={entry.filename}
          />
        ) : (
          <div className="file-icon">
            <FileImage size={18} />
          </div>
        )}

        <div className="validation-card-title">
          <strong>{entry.filename}</strong>
          {done && (
            <span className={rejected ? "danger-text" : "success-text"}>
              {rejected
                ? "Incorrect image — not a valid brain MRI"
                : entry.result?.tumor_detected
                  ? `Valid brain MRI — ${entry.result.tumor_type} detected`
                  : "Valid brain MRI — no tumor indicators"}
            </span>
          )}
        </div>
      </header>

      <ul className="validation-checklist">
        <li className={`check-step ${entry.brainCheck}`}>
          <CheckIcon state={entry.brainCheck} />
          <div>
            <strong>Brain image check</strong>
            <span>
              {entry.brainCheck === "running" &&
                "Checking if this is an image of a brain…"}
              {entry.brainCheck === "passed" &&
                "Brain anatomy recognised in the image."}
              {entry.brainCheck === "failed" &&
                "No brain anatomy recognised — image rejected."}
              {entry.brainCheck === "pending" && "Waiting to be checked."}
            </span>
          </div>
        </li>

        <li className={`check-step ${entry.mriCheck}`}>
          <CheckIcon state={entry.mriCheck} />
          <div>
            <strong>Brain MRI check</strong>
            <span>
              {entry.mriCheck === "running" && "Verifying MRI modality…"}
              {entry.mriCheck === "passed" &&
                `Confirmed brain MRI (${((entry.result?.brain_mri_validation?.confidence ?? 0) * 100).toFixed(2)}% confidence).`}
              {entry.mriCheck === "failed" &&
                "Image is not a brain MRI (e.g. CT scan or photograph)."}
              {entry.mriCheck === "pending" && "Waiting to be checked."}
            </span>
          </div>
        </li>
      </ul>

      {rejected && entry.result?.reason && (
        <div className="validation-rejected-row">
          <p className="validation-rejection-note">
            <AlertTriangle size={14} />
            {entry.result.reason}
          </p>

          {(onReupload || onRemove) && (
            <div className="rejected-actions">
              {onReupload && (
                <button type="button" className="reupload-button" onClick={onReupload}>
                  <RefreshCw size={14} />
                  Re-upload
                </button>
              )}

              {onRemove && (
                <button type="button" className="remove-file-action" onClick={onRemove}>
                  <Trash2 size={14} />
                  Remove File
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function ValidationResultCard({
  result,
  onReupload,
  onRemove,
}: {
  result: MRIValidationResponse;
} & CardActions) {
  const validation = result.brain_mri_validation;

  if (result.status === "rejected") {
    return (
      <article className="validation-card rejected">
        <header className="validation-card-header">
          <div className="file-icon">
            <AlertTriangle size={18} />
          </div>

          <div className="validation-card-title">
            <strong>{result.filename}</strong>
            <span>Validation failed — file not processed further</span>
          </div>

          <span className="validation-verdict rejected">
            Not a Brain MRI
          </span>
        </header>

        <div className="validation-rejected-row">
          <p className="validation-reason">{result.reason}</p>

          {(onReupload || onRemove) && (
            <div className="rejected-actions">
              {onReupload && (
                <button type="button" className="reupload-button" onClick={onReupload}>
                  <RefreshCw size={14} />
                  Re-upload
                </button>
              )}

              {onRemove && (
                <button type="button" className="remove-file-action" onClick={onRemove}>
                  <Trash2 size={14} />
                  Remove File
                </button>
              )}
            </div>
          )}
        </div>

        <div className="validation-metrics">
          <div className="validation-metric">
            <span className="validation-metric-label">
              Brain MRI Confidence
            </span>
            <span className="validation-metric-value danger">
              {(validation.confidence * 100).toFixed(2)}%
            </span>
          </div>

          <ProbabilityBar
            label="brain_mri"
            value={validation.probabilities.brain_mri}
            tone="info"
          />

          <ProbabilityBar
            label="not_brain_mri"
            value={validation.probabilities.not_brain_mri}
            tone="danger"
          />
        </div>
      </article>
    );
  }

  const screening = result.tumor_screening;
  const tumorFound = result.tumor_detected === true;
  const tumorTypeLabel = result.tumor_type
    ? result.tumor_type.charAt(0).toUpperCase() + result.tumor_type.slice(1)
    : null;

  return (
    <article className="validation-card">
      <header className="validation-card-header">
        <div className="file-icon">
          <ShieldCheck size={18} />
        </div>

        <div className="validation-card-title">
          <strong>{result.filename}</strong>
          <span>Valid brain MRI — screening completed</span>
        </div>

        <div className="validation-verdict-group">
          <span className="validation-verdict valid">Brain MRI</span>
          <span className={`validation-verdict ${tumorFound ? "warning" : "success"}`}>
            {tumorFound ? "Tumor Detected" : "No Tumor"}
          </span>
        </div>
      </header>

      <div className="validation-metrics">
        <div className="validation-metric">
          <span className="validation-metric-label">
            MRI Validation Confidence
          </span>
          <span className="validation-metric-value">
            {(validation.confidence * 100).toFixed(2)}%
          </span>
        </div>

        {screening && (
          <div className="validation-metric">
            <span className="validation-metric-label">
              Screening Confidence
            </span>
            <span className="validation-metric-value">
              {(screening.confidence * 100).toFixed(2)}%
            </span>
          </div>
        )}

        {tumorFound && tumorTypeLabel && (
          <div className="validation-metric">
            <span className="validation-metric-label">Tumor Type</span>
            <span className="validation-metric-value danger">
              {tumorTypeLabel}
            </span>
          </div>
        )}

        {tumorFound && result.confidence != null && (
          <div className="validation-metric">
            <span className="validation-metric-label">
              Classification Confidence
            </span>
            <span className="validation-metric-value">
              {(result.confidence * 100).toFixed(2)}%
            </span>
          </div>
        )}

        {tumorFound && result.tumor_area_percentage != null && (
          <div className="validation-metric">
            <span className="validation-metric-label">Tumor Area</span>
            <span className="validation-metric-value">
              {result.tumor_area_percentage.toFixed(4)}% ({result.tumor_area_pixels} px)
            </span>
          </div>
        )}

        {tumorFound && result.bbox && (
          <div className="validation-metric">
            <span className="validation-metric-label">
              <Crosshair size={12} /> Bounding Box
            </span>
            <span className="validation-metric-value mono">
              ({result.bbox.x_min}, {result.bbox.y_min}) — ({result.bbox.x_max}, {result.bbox.y_max})
            </span>
          </div>
        )}
      </div>

      {tumorFound && result.probabilities && (
        <div className="validation-probabilities">
          <p className="validation-metric-label">Tumor Type Probabilities</p>

          <ProbabilityBar label="glioma" value={result.probabilities.glioma} tone="danger" />
          <ProbabilityBar label="meningioma" value={result.probabilities.meningioma} tone="warning" />
          <ProbabilityBar label="pituitary" value={result.probabilities.pituitary} tone="info" />
        </div>
      )}

      {result.images &&
        (result.images.original || result.images.mask || result.images.crop || result.images.gradcam) && (
          <div className="validation-images">
            {result.images.original && (
              <ValidationImage label="Original" image={result.images.original} />
            )}
            {result.images.mask && (
              <ValidationImage label="Segmentation Mask" image={result.images.mask} />
            )}
            {result.images.crop && (
              <ValidationImage label="Tumor Crop" image={result.images.crop} />
            )}
            {result.images.gradcam && (
              <ValidationImage label="XAI Heatmap" image={result.images.gradcam} />
            )}
          </div>
        )}

      {!tumorFound && (
        <p className="validation-note">
          <ScanSearch size={14} />
          No tumor indicators found. Standard follow-up workflow applies.
        </p>
      )}
    </article>
  );
}

function CheckIcon({ state }: { state: TestState }) {
  if (state === "running") {
    return <Loader2 size={18} className="check-icon spin" />;
  }

  if (state === "passed") {
    return <CheckCircle2 size={18} className="check-icon passed" />;
  }

  if (state === "failed") {
    return <XCircle size={18} className="check-icon failed" />;
  }

  return <Circle size={18} className="check-icon pending" />;
}

function ProbabilityBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "info" | "danger" | "warning";
}) {
  return (
    <div className="probability-bar-row">
      <span className="probability-bar-label">{label}</span>

      <div className="probability-bar-track">
        <div
          className={`probability-bar-fill ${tone}`}
          style={{ width: `${Math.min(value * 100, 100)}%` }}
        />
      </div>

      <span className="probability-bar-value">
        {(value * 100).toFixed(2)}%
      </span>
    </div>
  );
}

function ValidationImage({
  label,
  image,
}: {
  label: string;
  image: { path: string; filename: string };
}) {
  return (
    <figure className="validation-image">
      <img src={image.path} alt={label} loading="lazy" />

      <figcaption>
        <span>{label}</span>
        <em>{image.filename}</em>
      </figcaption>
    </figure>
  );
}
