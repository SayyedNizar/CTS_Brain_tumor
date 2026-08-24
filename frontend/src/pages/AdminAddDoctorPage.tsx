import {
  Activity,
  ArrowLeft,
  LockKeyhole,
  Mail,
  Shield,
  Stethoscope,
  User,
  Users,
  LogOut,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

type DoctorForm = {
  name: string;
  email: string;
  password: string;
};

const initialForm: DoctorForm = {
  name: "",
  email: "",
  password: "",
};

export function AdminAddDoctorPage() {
  const navigate = useNavigate();

  const [form, setForm] =
    useState<DoctorForm>(initialForm);

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (
    field: keyof DoctorForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
    setError(null);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.name || !form.email || !form.password) {
      setError("Please fill out all fields.");
      return;
    }
    
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("brain_mri_token");
      const response = await fetch("/api/v1/admin/doctors", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          full_name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.detail || "Failed to create doctor account");
      }

      setSaved(true);
      setForm(initialForm);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred");
    } finally {
      setLoading(false);
    }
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
              navigate("/admin/audit")
            }
          >
            <Shield size={18} />
            <span>Audit History</span>
          </button>

          <button
            type="button"
            className="admin-nav-item"
            onClick={() =>
              navigate("/admin/login", {
                replace: true,
              })
            }
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </nav>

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

        {/* STATUS MESSAGES */}
        {saved && (
          <div className="admin-success-message">
            Doctor account created successfully.
          </div>
        )}
        
        {error && (
          <div className="admin-error-message" style={{ background: '#fef2f2', color: '#b91c1c', padding: '16px', borderRadius: '8px', marginBottom: '24px', border: '1px solid #fee2e2' }}>
            {error}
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
                disabled={loading}
              >
                <Stethoscope size={16} />
                {loading ? "Creating..." : "Create Doctor Account"}
              </button>

            </div>

          </form>

        </section>

      </main>

    </div>
  );
}