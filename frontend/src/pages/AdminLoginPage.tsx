import {
  Brain,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function AdminLoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);

  const handleAdminLogin = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    navigate("/admin/dashboard", {
      replace: true,
    });
  };

  return (
    <main className="login-page">

      <section className="login-card">

        <div className="login-brand">

          <div className="brain-icon">
            <Brain
              size={48}
              strokeWidth={1.6}
            />
          </div>

          <h1>
            BRAIN MRI
          </h1>

          <h2>
            ADMIN PORTAL
          </h2>

          <p>
            System Administration & Monitoring
          </p>

        </div>

        <form
          className="login-form"
          onSubmit={handleAdminLogin}
        >

          <label htmlFor="admin-email">
            Admin Email
          </label>

          <div className="input-container">

            <Mail size={17} />

            <input
              id="admin-email"
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />

          </div>

          <label htmlFor="admin-password">
            Password
          </label>

          <div className="input-container">

            <LockKeyhole size={17} />

            <input
              id="admin-password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Enter admin password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword(
                  (value) => !value
                )
              }
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>

          </div>

          <button
            type="submit"
            className="login-button"
          >
            ADMIN LOGIN
          </button>

        </form>

        <button
          type="button"
          className="forgot-password"
          onClick={() =>
            navigate("/login")
          }
        >
          Back to User Login
        </button>

        <p className="security-text">
          Restricted access for authorized
          administrators only
        </p>

      </section>

    </main>
  );
}