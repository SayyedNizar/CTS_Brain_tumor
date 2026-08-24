import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileImage,
  Loader2,
  Phone,
  ScanSearch,
  Upload,
  User,
  X,
} from "lucide-react";

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";
import {
  ValidationResultsPanel,
  ValidationTestModal,
} from "../components/validation/ValidationUI";
import { patientService } from "../services/patientService";
import { predictionService } from "../services/predictionService";
import type { MRIValidationResponse } from "../types";

type PatientCaseForm = {
  name: string;
  age: string;
  gender: "Female" | "Male" | "Other" | "";
  dateOfBirth: string;
  phone: string;
  symptoms: string;
  referringDoctor: string;
  priority: "Routine" | "Urgent" | "High Priority" | "";
  clinicalNotes: string;
};

type SelectedFile = {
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

const initialForm: PatientCaseForm = {
  name: "",
  age: "",
  gender: "",
  dateOfBirth: "",
  phone: "",
  symptoms: "",
  referringDoctor: "",
  priority: "",
  clinicalNotes: "",
};

const MAX_FILES = 10;

export function NewPatientCasePage() {
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] =
    useState<PatientCaseForm>(initialForm);

  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);
  const [testOpen, setTestOpen] = useState(false);
  const [validationResults, setValidationResults] = useState<MRIValidationResponse[]>([]);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [showLockAlert, setShowLockAlert] = useState(false);
  const lockAlertTimer = useRef<number | null>(null);

  const [availableDoctors, setAvailableDoctors] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/v1/doctor/list", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("brain_mri_token")}`
      }
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch doctors");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setAvailableDoctors(data);
      })
      .catch((err) => console.error(err));

    return () => { cancelled = true; };
  }, []);

  const handleChange = (
    field: keyof PatientCaseForm,
    value: string
  ) => {
    setForm((current) => {
      const updated = { ...current, [field]: value };

      // Auto-calculate Age if Date of Birth changes
      if (field === "dateOfBirth" && value) {
        const dob = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
          age--;
        }
        updated.age = Math.max(0, age).toString();
      } 
      // Auto-set a rough Date of Birth if Age is typed and DOB is currently empty
      else if (field === "age" && value && !current.dateOfBirth) {
        const currentYear = new Date().getFullYear();
        const birthYear = currentYear - Number(value);
        updated.dateOfBirth = `${birthYear}-01-01`;
      }

      return updated;
    });
  };

  const createFileId = (file: File) => {
    return `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`;
  };

  const addFiles = (incomingFiles: FileList | File[]) => {
    const validFiles = Array.from(incomingFiles).filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      return ["jpg", "jpeg", "png"].includes(extension || "");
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

      // Release previews of files dropped beyond the limit
      combined.slice(MAX_FILES).forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });

      return combined.slice(0, MAX_FILES);
    });

    setCreated(false);
    // New files must be validated again before submitting
    setValidationResults([]);
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      addFiles(event.target.files);
    }

    event.target.value = "";
  };

  const removeFile = (id: string) => {
    setFiles((current) => {
      const removed = current.find((item) => item.id === id);

      if (removed?.previewUrl) {
        URL.revokeObjectURL(removed.previewUrl);
      }

      return current.filter((item) => item.id !== id);
    });

    setCreated(false);
    setValidationResults([]);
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

    if (!["jpg", "jpeg", "png"].includes(extension || "")) {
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
    setCreated(false);
    setValidationResults([]);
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

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      addFiles(event.dataTransfer.files);
    }
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setSubmitting(true);

    if (form.dateOfBirth && form.age) {
      const dob = new Date(form.dateOfBirth);
      const today = new Date();
      let calculatedAge = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        calculatedAge--;
      }
      if (calculatedAge !== Number(form.age)) {
        alert("The entered Age does not match the Date of Birth. Please correct them before submitting.");
        setSubmitting(false);
        return;
      }
    }

    /*
      Creates the patient case in the backend, then
      uploads any attached MRI scans for AI screening.
    */

    try {
      const patient = await patientService.create({
        name: form.name,
        age: Number(form.age) || 0,
        gender: form.gender || "Other",
        phone: form.phone,
        symptoms: form.symptoms,
        referringDoctor: form.referringDoctor,
        priority: form.priority,
        clinicalNotes:
          form.clinicalNotes ||
          "New patient case created. No scans uploaded yet.",
      });

      const patientId = patient.id;

      for (const item of files) {
        await predictionService.predictMRI(item.file, item.file.name, patientId);
      }

      setCreated(true);

      files.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });

      setFiles([]);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      window.setTimeout(() => {
        navigate("/patients");
      }, 1200);
    } catch (error) {
      console.error("Patient case creation failed", error);
    } finally {
      setSubmitting(false);
    }
  };

  /*
    The Create Patient Case button stays locked until
    every attached MRI has passed the AI validation test.
    Cases without any files can still be created.
  */
  const allFilesValidated =
    files.length > 0 &&
    files.every((item) =>
      validationResults.some(
        (result) =>
          result.filename === item.file.name &&
          result.status === "success"
      )
    );

  const canCreate = files.length === 0 || allFilesValidated;

  /*
    Distinguish why creation is locked so the alert
    guides the doctor to the right next step.
  */
  const tested = validationResults.length > 0;
  const hasRejectedFiles = validationResults.some(
    (result) => result.status === "rejected"
  );

  const lockAlertMessage = hasRejectedFiles
    ? "Some uploaded files failed the AI validation. Re-upload or remove the rejected files, then run Test Files again."
    : tested
      ? "Files changed since the last test. Run Test Files again before continuing."
      : "Click the Test Files option and pass the AI validation, then continue.";

  // Dismiss the lock alert once validation unlocks the button
  useEffect(() => {
    if (canCreate) {
      setShowLockAlert(false);
    }
  }, [canCreate]);

  // Clean up the alert timer on unmount
  useEffect(() => {
    return () => {
      if (lockAlertTimer.current) {
        window.clearTimeout(lockAlertTimer.current);
      }
    };
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main patient-page new-patient-page">
        <header className="dashboard-header compact-header">
          <div>
            <p className="dashboard-eyebrow">PATIENT DIRECTORY</p>
            <h1>New Patient Case</h1>
          </div>

          <button
            type="button"
            className="secondary-action small-action"
            onClick={() => navigate("/patients")}
          >
            <ArrowLeft size={16} />
            Back to Patients
          </button>
        </header>

        <section className="panel-card patient-directory-panel">
          <div className="patient-form-header">
            <div>
              <p className="section-label">CASE INTAKE</p>
              <h2>Patient Information</h2>
            </div>

            <ClipboardList size={21} />
          </div>

          <form className="patient-case-form" onSubmit={handleSubmit}>
            {/* NAME */}
            <div className="patient-form-group">
              <label htmlFor="patient-name">Patient Name</label>

              <div className="patient-input-wrapper">
                <User size={16} />

                <input
                  id="patient-name"
                  type="text"
                  placeholder="Enter full name"
                  maxLength={50}
                  value={form.name}
                  onChange={(event) => handleChange("name", event.target.value)}
                  required
                />
              </div>
            </div>

            {/* AGE */}
            <div className="patient-form-group">
              <label htmlFor="patient-age">Age</label>

              <div className="patient-input-wrapper">
                <Activity size={16} />

                <input
                  id="patient-age"
                  type="number"
                  min={1}
                  max={99}
                  placeholder="Enter age"
                  value={form.age}
                  onChange={(event) => handleChange("age", event.target.value)}
                  required
                />
              </div>
            </div>

            {/* GENDER */}
            <div className="patient-form-group">
              <label htmlFor="patient-gender">Gender</label>

              <select
                id="patient-gender"
                value={form.gender}
                onChange={(event) => handleChange("gender", event.target.value)}
                required
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* DATE OF BIRTH */}
            <div className="patient-form-group">
              <label htmlFor="patient-dob">Date of Birth</label>

              <div className="patient-input-wrapper">
                <CalendarDays size={16} />

                <input
                  id="patient-dob"
                  type="date"
                  max={new Date().toISOString().split("T")[0]}
                  value={form.dateOfBirth}
                  onChange={(event) =>
                    handleChange("dateOfBirth", event.target.value)
                  }
                  required
                />
              </div>
            </div>

            {/* PHONE */}
            <div className="patient-form-group">
              <label htmlFor="patient-phone">Contact Number</label>

              <div className="patient-input-wrapper">
                <Phone size={16} />

                <input
                  id="patient-phone"
                  type="tel"
                  placeholder="Enter contact number"
                  pattern="^[+]?[0-9]{10,15}$"
                  maxLength={15}
                  value={form.phone}
                  onChange={(event) => handleChange("phone", event.target.value)}
                  required
                />
              </div>
            </div>

            {/* REFERRING DOCTOR */}
            <div className="patient-form-group">
              <label htmlFor="patient-referrer">Referring Doctor</label>

              <select
                id="patient-referrer"
                value={form.referringDoctor}
                onChange={(event) =>
                  handleChange("referringDoctor", event.target.value)
                }
                required
              >
                <option value="">Select a doctor</option>
                {availableDoctors.map((doc) => (
                  <option key={doc.id} value={doc.name}>
                    {doc.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SYMPTOMS */}
            <div className="patient-form-group patient-form-full">
              <label htmlFor="patient-symptoms">Reported Symptoms</label>

              <textarea
                id="patient-symptoms"
                rows={3}
                placeholder="e.g. Persistent headaches, blurred vision, morning nausea"
                value={form.symptoms}
                onChange={(event) =>
                  handleChange("symptoms", event.target.value)
                }
                required
              />
            </div>

            {/* PRIORITY */}
            <div className="patient-form-group">
              <label htmlFor="patient-priority">Case Priority</label>

              <select
                id="patient-priority"
                value={form.priority}
                onChange={(event) =>
                  handleChange("priority", event.target.value)
                }
                required
              >
                <option value="">Select priority</option>
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="High Priority">High Priority</option>
              </select>
            </div>

            {/* CLINICAL NOTES */}
            <div className="patient-form-group patient-form-full">
              <label htmlFor="patient-notes">Clinical Notes</label>

              <textarea
                id="patient-notes"
                rows={3}
                placeholder="Relevant medical history, medications, prior imaging..."
                value={form.clinicalNotes}
                onChange={(event) =>
                  handleChange("clinicalNotes", event.target.value)
                }
              />
            </div>

            {/* MRI UPLOAD */}
            <div className="patient-upload-section patient-form-full">
              <div className="patient-upload-heading">
                <div>
                  <p className="section-label">MRI SCAN</p>
                  <h2>Attach MRI Scans</h2>
                  <p>
                    Upload the patient's MRI images now to start AI-assisted
                    screening immediately after the case is created.
                  </p>
                </div>

                <div className="batch-limit">
                  {files.length} / {MAX_FILES}
                </div>
              </div>

              <div
                className={`drop-zone ${dragActive ? "drag-active" : ""}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <div className="upload-cloud">
                  <Upload size={34} />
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
                  Supported formats: JPG, JPEG, PNG (up to {MAX_FILES} files)
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  multiple
                  hidden
                  onChange={handleFileInput}
                />

                <input
                  ref={replaceInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  hidden
                  onChange={handleReplaceFile}
                />
              </div>

              <div className="selected-files-header">
                <div>
                  Selected Files <span>({files.length} / {MAX_FILES})</span>
                </div>

                {files.length > 0 && (
                  <button
                    type="button"
                    className="remove-all-button"
                    onClick={() => {
                      files.forEach((item) => {
                        if (item.previewUrl) {
                          URL.revokeObjectURL(item.previewUrl);
                        }
                      });

                      setFiles([]);
                      setValidationResults([]);
                      setCreated(false);

                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  >
                    <X size={14} /> Deselect All
                  </button>
                )}
              </div>

              <div className="selected-files">
                {files.length === 0 ? (
                  <div className="empty-files">
                    <FileImage size={20} />
                    <span>No MRI files selected yet.</span>
                  </div>
                ) : (
                  files.map((item) => (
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
                        onClick={() => removeFile(item.id)}
                        aria-label={`Remove ${item.file.name}`}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {files.length > 0 && (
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

                  {!canCreate && hasRejectedFiles && (
                    <span className="test-files-hint danger-text">
                      {validationResults.filter((r) => r.status === "rejected").length}{" "}
                      file(s) rejected — re-upload or remove them, then test again
                    </span>
                  )}

                  {!canCreate && !hasRejectedFiles && (
                    <span className="test-files-hint">
                      Run the AI validation test to unlock case creation
                    </span>
                  )}

                  {allFilesValidated && (
                    <span className="test-files-hint success-text">
                      All files validated — ready to create the case
                    </span>
                  )}
                </div>
              )}

              <ValidationResultsPanel
                results={validationResults}
                onReupload={handleReupload}
                onRemove={handleRemoveByName}
              />
            </div>

            {/* SUCCESS */}
            {created && (
              <div className="upload-success patient-form-full">
                <CheckCircle2 size={19} />
                <div>
                  <strong>Patient case created successfully</strong>
                  <p>Redirecting to the patient directory…</p>
                </div>
              </div>
            )}

            {/* LOCKED ALERT */}
            {showLockAlert && (
              <div className="validation-lock-alert patient-form-full" role="alert">
                <AlertTriangle size={16} />
                {lockAlertMessage}
              </div>
            )}

            {/* ACTIONS */}
            <div className="patient-form-actions patient-form-full">
              <button
                type="button"
                className="secondary-action"
                onClick={() => navigate("/patients")}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-action"
                disabled={submitting}
                onClick={(event) => {
                  if (!canCreate) {
                    event.preventDefault();
                    setShowLockAlert(true);

                    if (lockAlertTimer.current) {
                      window.clearTimeout(lockAlertTimer.current);
                    }

                    lockAlertTimer.current = window.setTimeout(() => {
                      setShowLockAlert(false);
                    }, 4000);
                  }
                }}
              >
                {submitting ? (
                  "Creating Case…"
                ) : (
                  <>
                    <ClipboardList size={16} />
                    Create Patient Case
                  </>
                )}
              </button>
            </div>
          </form>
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
      </main>
    </div>
  );
}
