import { login } from "../services/authService";

import {
  Brain,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export function LoginPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      // ============================================
      // REAL BACKEND LOGIN
      // ============================================

      const response = await login(
        email.trim(),
        password
      );

      // ============================================
      // ROLE-BASED NAVIGATION
      // ============================================

      if (response.user.role === "ADMIN") {
        navigate("/admin/dashboard", {
          replace: true,
        });

        return;
      }

      if (response.user.role === "DOCTOR") {
        navigate("/dashboard", {
          replace: true,
        });

        return;
      }

      setError(
        "Invalid user role."
      );

    } catch (err) {

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(
          "Login failed. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">

      <section className="login-card">

        {/* =================================
            BRAND
        ================================= */}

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
            ANALYSIS SYSTEM
          </h2>

          <p>
            AI-Assisted Clinical Decision Support
          </p>

        </div>

        {/* =================================
            LOGIN FORM
        ================================= */}

        <form
          className="login-form"
          onSubmit={handleLogin}
        >

          {/* EMAIL */}

          <label htmlFor="email">
            Email
          </label>

          <div className="input-container">

            <Mail size={17} />

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              autoComplete="email"
              required
              disabled={loading}
            />

          </div>

          {/* PASSWORD */}

          <label htmlFor="password">
            Password
          </label>

          <div className="input-container">

            <LockKeyhole size={17} />

            <input
              id="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Enter your password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              autoComplete="current-password"
              required
              disabled={loading}
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword(
                  (value) => !value
                )
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              disabled={loading}
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>

          </div>

          {/* ERROR */}

          {error && (
            <p
              className="login-error"
              role="alert"
            >
              {error}
            </p>
          )}

          {/* FORGOT PASSWORD */}

          <button
            type="button"
            className="forgot-password"
            onClick={() => {
              console.log(
                "Forgot password clicked"
              );
            }}
            disabled={loading}
          >
            Forgot Password?
          </button>

          {/* USER LOGIN */}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading
              ? "LOGGING IN..."
              : "LOGIN"}
          </button>

        </form>

        {/* =================================
            ADMIN LOGIN
        ================================= */}

        <button
          type="button"
          className="admin-login-link"
          onClick={() =>
            navigate("/admin/login")
          }
          disabled={loading}
        >
          ADMIN LOGIN
        </button>

        {/* =================================
            REGISTER
        ================================= */}

        <div className="register-login-link">

          <span>
            Don't have an account?
          </span>

          <button
            type="button"
            onClick={() =>
              navigate("/register")
            }
            disabled={loading}
          >
            Create Account
          </button>

        </div>

        {/* =================================
            SECURITY
        ================================= */}

        <p className="security-text">
          Secure access for authorized clinicians only
        </p>

      </section>

    </main>
  );
}