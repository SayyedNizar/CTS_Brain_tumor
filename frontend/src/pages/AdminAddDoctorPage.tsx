import {
  Activity,
  ArrowLeft,
  FileText,
  LockKeyhole,
  Mail,
  Phone,
  Shield,
  Stethoscope,
  User,
  Users,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

type DoctorForm = {
  name: string;
  email: string;
  password: string;
  specialization: string;
  registrationNumber: string;
  department: string;
  phone: string;
};

const initialForm: DoctorForm = {
  name: "",
  email: "",
  password: "",
  specialization: "",
  registrationNumber: "",
  department: "",
  phone: "",
};

export function AdminAddDoctorPage() {
  const navigate = useNavigate();

  const [form, setForm] =
    useState<DoctorForm>(initialForm);

  const [saved, setSaved] = useState(false);

  const handleChange = (
    field: keyof DoctorForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    /*
      Frontend-only implementation for now.

      Later this should call your backend API
      to create the doctor account securely.
    */

    const existingDoctors = JSON.parse(
      localStorage.getItem("brain_mri_doctors") ||
        "[]"
    );

    const doctor = {
      id: `DOC${Date.now()}`,
      ...form,
      role: "Clinician",
      status: "Active",
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "brain_mri_doctors",
      JSON.stringify([
        ...existingDoctors,
        doctor,
      ])
    );

    setSaved(true);
    setForm(initialForm);
  };

  return (
    <div className="admin-layout">

      {/* ADMIN SIDEBAR */}
      <aside className="admin-sidebar">

        <div className="admin-brand">

          <Shield size={26} />

          <div>
            <strong>BRAIN MRI</strong>
            <span>ADMIN PORTAL</span>
          </div>

        </div>

        <nav className="admin-navigation">

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/dashboard")
            }
          >
            <Activity size={18} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className="admin-nav-item active"
            onClick={() =>
              navigate("/admin/users")
            }
          >
            <Users size={18} />
            <span>User Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/cases")
            }
          >
            <FileText size={18} />
            <span>Case Management</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/reports")
            }
          >
            <FileText size={18} />
            <span>Reports</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/audit")
            }
          >
            <Shield size={18} />
            <span>Audit History</span>
          </button>

        </nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={() =>
            navigate("/admin/login", {
              replace: true,
            })
          }
        >
          Logout
        </button>

      </aside>

      {/* MAIN */}
      <main className="admin-main">

        {/* HEADER */}
        <header className="admin-header">

          <button
            type="button"
            className="admin-back-button"
            onClick={() =>
              navigate("/admin/dashboard")
            }
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>

          <div className="admin-add-doctor-header">

            <div>

              <p className="admin-eyebrow">
                DOCTOR MANAGEMENT
              </p>

              <h1>
                Add Doctor
              </h1>

              <p>
                Create a new clinician account for the
                Brain MRI Analysis System.
              </p>

            </div>

          </div>

        </header>

        {/* SUCCESS */}
        {saved && (
          <div className="admin-success-message">
            Doctor account created successfully.
          </div>
        )}

        {/* FORM */}
        <section className="admin-panel admin-doctor-form-panel">

          <div className="admin-panel-header">

            <div>

              <p className="section-label">
                DOCTOR ACCOUNT
              </p>

              <h2>
                Doctor Information
              </h2>

            </div>

            <Stethoscope size={21} />

          </div>

          <form
            className="admin-doctor-form"
            onSubmit={handleSubmit}
          >

            {/* NAME */}
            <div className="admin-form-group">

              <label htmlFor="doctor-name">
                Doctor Name
              </label>

              <div className="admin-input-wrapper">
                <User size={16} />

                <input
                  id="doctor-name"
                  type="text"
                  placeholder="Enter full name"
                  value={form.name}
                  onChange={(event) =>
                    handleChange(
                      "name",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

            </div>

            {/* EMAIL */}
            <div className="admin-form-group">

              <label htmlFor="doctor-email">
                Email Address
              </label>

              <div className="admin-input-wrapper">
                <Mail size={16} />

                <input
                  id="doctor-email"
                  type="email"
                  placeholder="doctor@example.com"
                  value={form.email}
                  onChange={(event) =>
                    handleChange(
                      "email",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

            </div>

            {/* PASSWORD */}
            <div className="admin-form-group">

              <label htmlFor="doctor-password">
                Password
              </label>

              <div className="admin-input-wrapper">
                <LockKeyhole size={16} />

                <input
                  id="doctor-password"
                  type="password"
                  placeholder="Create temporary password"
                  value={form.password}
                  onChange={(event) =>
                    handleChange(
                      "password",
                      event.target.value
                    )
                  }
                  required
                  minLength={8}
                />
              </div>

            </div>

            {/* PHONE */}
            <div className="admin-form-group">

              <label htmlFor="doctor-phone">
                Phone Number
              </label>

              <div className="admin-input-wrapper">
                <Phone size={16} />

                <input
                  id="doctor-phone"
                  type="tel"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={(event) =>
                    handleChange(
                      "phone",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

            </div>

            {/* SPECIALIZATION */}
            <div className="admin-form-group">

              <label htmlFor="doctor-specialization">
                Specialization
              </label>

              <select
                id="doctor-specialization"
                value={form.specialization}
                onChange={(event) =>
                  handleChange(
                    "specialization",
                    event.target.value
                  )
                }
                required
              >
                <option value="">
                  Select specialization
                </option>

                <option value="Radiology">
                  Radiology
                </option>

                <option value="Neuroradiology">
                  Neuroradiology
                </option>

                <option value="Neurology">
                  Neurology
                </option>

                <option value="Neurosurgery">
                  Neurosurgery
                </option>

                <option value="Oncology">
                  Oncology
                </option>
              </select>

            </div>

            {/* DEPARTMENT */}
            <div className="admin-form-group">

              <label htmlFor="doctor-department">
                Department
              </label>

              <select
                id="doctor-department"
                value={form.department}
                onChange={(event) =>
                  handleChange(
                    "department",
                    event.target.value
                  )
                }
                required
              >
                <option value="">
                  Select department
                </option>

                <option value="Radiology">
                  Radiology
                </option>

                <option value="Neurology">
                  Neurology
                </option>

                <option value="Neurosurgery">
                  Neurosurgery
                </option>

                <option value="Oncology">
                  Oncology
                </option>

                <option value="Medical Imaging">
                  Medical Imaging
                </option>
              </select>

            </div>

            {/* REGISTRATION NUMBER */}
            <div className="admin-form-group admin-form-full">

              <label htmlFor="doctor-registration">
                Medical Registration Number
              </label>

              <div className="admin-input-wrapper">
                <FileText size={16} />

                <input
                  id="doctor-registration"
                  type="text"
                  placeholder="Enter registration number"
                  value={
                    form.registrationNumber
                  }
                  onChange={(event) =>
                    handleChange(
                      "registrationNumber",
                      event.target.value
                    )
                  }
                  required
                />
              </div>

            </div>

            {/* ACTIONS */}
            <div className="admin-doctor-actions">

              <button
                type="button"
                className="admin-action-button"
                onClick={() =>
                  navigate("/admin/dashboard")
                }
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-button"
              >
                <Stethoscope size={16} />
                Create Doctor Account
              </button>

            </div>

          </form>

        </section>

      </main>

    </div>
  );
}