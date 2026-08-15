import { Sidebar } from "../components/layout/Sidebar";

import {
  ArrowLeft,
  CheckCircle2,
  FileImage,
  Files,
  FilePlus2,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import {
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

type SelectedFile = {
  id: string;
  file: File;
};

type UploadMode = "single" | "multiple";

export function UploadBatchPage() {
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadMode, setUploadMode] =
    useState<UploadMode>("single");

  const [files, setFiles] = useState<SelectedFile[]>([]);

  const [dragActive, setDragActive] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [uploaded, setUploaded] =
    useState(false);

  const MAX_FILES = uploadMode === "single" ? 1 : 20;

  const createFileId = (file: File) => {
    return `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`;
  };

  const addFiles = (
    incomingFiles: FileList | File[]
  ) => {
    const validFiles = Array.from(
      incomingFiles
    ).filter((file) => {
      const extension = file.name
        .split(".")
        .pop()
        ?.toLowerCase();

      return [
        "jpg",
        "jpeg",
        "png",
        "dcm",
      ].includes(extension || "");
    });

    if (uploadMode === "single") {
      const firstFile = validFiles[0];

      if (!firstFile) {
        return;
      }

      setFiles([
        {
          id: createFileId(firstFile),
          file: firstFile,
        },
      ]);

      setUploaded(false);
      return;
    }

    setFiles((current) => {
      const existingKeys = new Set(
        current.map(
          (item) =>
            `${item.file.name}-${item.file.size}-${item.file.lastModified}`
        )
      );

      const newFiles = validFiles.filter(
        (file) => {
          const key = `${file.name}-${file.size}-${file.lastModified}`;

          return !existingKeys.has(key);
        }
      );

      const combined = [
        ...current,
        ...newFiles.map((file) => ({
          id: createFileId(file),
          file,
        })),
      ];

      return combined.slice(0, MAX_FILES);
    });

    setUploaded(false);
  };

  const handleSingleMode = () => {
    setUploadMode("single");
    setFiles([]);
    setUploaded(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleMultipleMode = () => {
    setUploadMode("multiple");
    setFiles([]);
    setUploaded(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleBrowse = () => {
    fileInputRef.current?.click();
  };

  const handleFileInput = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (event.target.files) {
      addFiles(event.target.files);
    }

    event.target.value = "";
  };

  const removeFile = (id: string) => {
    setFiles((current) =>
      current.filter(
        (item) => item.id !== id
      )
    );

    setUploaded(false);
  };

  const removeAll = () => {
    setFiles([]);
    setUploaded(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = () => {
    if (!files.length || uploading) {
      return;
    }

    setUploading(true);
    setUploaded(false);

    // Frontend demo simulation.
    // Connect your backend upload API here later.
    setTimeout(() => {
      setUploading(false);
      setUploaded(true);
    }, 1200);
  };

  const handleDrop = (
    event: React.DragEvent<HTMLDivElement>
  ) => {
    event.preventDefault();
    setDragActive(false);

    if (
      event.dataTransfer.files &&
      event.dataTransfer.files.length > 0
    ) {
      addFiles(event.dataTransfer.files);
    }
  };

  const modeDescription =
    uploadMode === "single"
      ? "Select one MRI image for individual processing."
      : "Select multiple MRI images for batch processing.";

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN */}
      <main className="dashboard-main upload-main">

        {/* HEADER */}
        <header className="dashboard-header">

          <div>
            <p className="dashboard-eyebrow">
              CASE INTAKE
            </p>

            <h1>
              Upload MRI Batch
            </h1>
          </div>

        </header>

        {/* UPLOAD CARD */}
        <section className="upload-card">

          {/* HEADING */}
          <div className="upload-heading">

            <div>

              <p className="section-label">
                MRI DATASET
              </p>

              <h2>
                Upload MRI Batch
              </h2>

              <p>
                Choose whether you want to upload
                one MRI file or multiple MRI files.
              </p>

            </div>

            <div className="batch-limit">
              {files.length} / {MAX_FILES}
            </div>

          </div>

          {/* UPLOAD MODE SELECTION */}
          <div className="upload-mode-selection">

            <button
              type="button"
              className={`upload-mode-card ${
                uploadMode === "single"
                  ? "selected"
                  : ""
              }`}
              onClick={handleSingleMode}
            >

              <div className="upload-mode-icon">
                <FilePlus2 size={30} />
              </div>

              <div className="upload-mode-content">

                <strong>
                  Upload One MRI
                </strong>

                <span>
                  Upload a single MRI file
                  for individual analysis.
                </span>

              </div>

              <div className="upload-mode-indicator">
                {uploadMode === "single"
                  ? "Selected"
                  : "Select"}
              </div>

            </button>

            <button
              type="button"
              className={`upload-mode-card ${
                uploadMode === "multiple"
                  ? "selected"
                  : ""
              }`}
              onClick={handleMultipleMode}
            >

              <div className="upload-mode-icon">
                <Files size={30} />
              </div>

              <div className="upload-mode-content">

                <strong>
                  Upload Multiple MRI
                </strong>

                <span>
                  Upload up to 20 MRI files
                  for batch processing.
                </span>

              </div>

              <div className="upload-mode-indicator">
                {uploadMode === "multiple"
                  ? "Selected"
                  : "Select"}
              </div>

            </button>

          </div>

          {/* CURRENT MODE */}
          <div className="upload-mode-info">

            <strong>
              {uploadMode === "single"
                ? "Single MRI Upload"
                : "Multiple MRI Batch Upload"}
            </strong>

            <span>
              {modeDescription}
            </span>

          </div>

          {/* DROP ZONE */}
          <div
            className={`drop-zone ${
              dragActive
                ? "drag-active"
                : ""
            }`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => {
              setDragActive(false);
            }}
            onDrop={handleDrop}
          >

            <div className="upload-cloud">
              <Upload size={34} />
            </div>

            <h3>
              {uploadMode === "single"
                ? "Drag & Drop one MRI file here"
                : "Drag & Drop multiple MRI files here"}
            </h3>

            <span className="or-text">
              or
            </span>

            <button
              type="button"
              className="browse-button"
              onClick={handleBrowse}
            >
              {uploadMode === "single"
                ? "Browse MRI File"
                : "Browse MRI Files"}
            </button>

            <p className="supported-text">
              Supported formats: JPG, JPEG, PNG, DICOM
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.dcm"
              multiple={
                uploadMode === "multiple"
              }
              hidden
              onChange={handleFileInput}
            />

          </div>

          {/* FILE HEADER */}
          <div className="selected-files-header">

            <div>
              Selected Files

              <span>
                ({files.length} / {MAX_FILES})
              </span>
            </div>

            {files.length > 0 && (
              <button
                type="button"
                className="remove-all-button"
                onClick={removeAll}
              >
                <Trash2 size={14} />
                Remove All
              </button>
            )}

          </div>

          {/* FILE LIST */}
          <div className="selected-files">

            {files.length === 0 ? (

              <div className="empty-files">

                <FileImage size={20} />

                <span>
                  No MRI files selected yet.
                </span>

              </div>

            ) : (

              files.map((item) => (

                <div
                  className="file-row"
                  key={item.id}
                >

                  <div className="file-icon">
                    <FileImage size={18} />
                  </div>

                  <div className="file-information">

                    <strong>
                      {item.file.name}
                    </strong>

                    <span>
                      {(
                        item.file.size /
                        1024 /
                        1024
                      ).toFixed(2)}
                      {" MB"}
                    </span>

                  </div>

                  <button
                    type="button"
                    className="remove-file-button"
                    onClick={() =>
                      removeFile(item.id)
                    }
                    aria-label={`Remove ${item.file.name}`}
                  >
                    <X size={16} />
                  </button>

                </div>

              ))

            )}

          </div>

          {/* SUCCESS */}
          {uploaded && (
            <div className="upload-success">

              <CheckCircle2 size={19} />

              <div>

                <strong>
                  {uploadMode === "single"
                    ? "MRI uploaded successfully"
                    : "MRI batch uploaded successfully"}
                </strong>

                <p>
                  {uploadMode === "single"
                    ? "Ready for AI-assisted screening."
                    : `${files.length} MRI files are ready for AI-assisted screening.`}
                </p>

              </div>

            </div>
          )}

          {/* ACTIONS */}
          <div className="upload-actions">

            <button
              type="button"
              className="back-button"
              onClick={() =>
                navigate("/dashboard")
              }
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </button>

            <button
              type="button"
              className="upload-batch-button"
              disabled={
                !files.length ||
                uploading
              }
              onClick={handleUpload}
            >

              {uploading ? (
                "Uploading..."
              ) : (
                <>
                  <Upload size={16} />

                  {uploadMode === "single"
                    ? "Upload MRI"
                    : "Upload All MRI"}
                </>
              )}

            </button>

          </div>

        </section>

        {/* SAFETY NOTICE */}
        <section className="ai-notice">

          <div className="ai-notice-icon">
            <Upload size={21} />
          </div>

          <div>

            <strong>
              Secure MRI Intake
            </strong>

            <p>
              Uploaded images are intended for
              clinical workflow processing. AI
              screening results must be reviewed
              by an authorized clinician.
            </p>

          </div>

        </section>

      </main>

    </div>
  );
}