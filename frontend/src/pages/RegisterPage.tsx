import {
  Brain,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function RegisterPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");

  const handleRegister = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters."
      );
      return;
    }

    // Frontend demo only.
    // Real registration will be connected to your friend's backend later.

    navigate("/login");
  };

  return (
    <main className="login-page">

      <section className="login-card register-card">

        {/* BRAND */}
        <div className="login-brand">

          <div className="brain-icon">
            <Brain
              size={46}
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
            Create your clinician account
          </p>

        </div>

        {/* FORM */}
        <form
          className="login-form"
          onSubmit={handleRegister}
        >

          {/* NAME */}
          <label htmlFor="name">
            Full Name
          </label>

          <div className="input-container">

            <User size={17} />

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              required
            />

          </div>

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
              required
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
              placeholder="Create a password"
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
              aria-label="Toggle password visibility"
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>

          </div>

          {/* CONFIRM PASSWORD */}
          <label htmlFor="confirmPassword">
            Confirm Password
          </label>

          <div className="input-container">

            <LockKeyhole size={17} />

            <input
              id="confirmPassword"
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(
                  event.target.value
                )
              }
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword(
                  (value) => !value
                )
              }
              aria-label="Toggle confirm password visibility"
            >
              {showConfirmPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>

          </div>

          {/* ERROR */}
          {error && (
            <div className="register-error">
              {error}
            </div>
          )}

          {/* REGISTER */}
          <button
            type="submit"
            className="login-button"
          >
            CREATE ACCOUNT
          </button>

        </form>

        {/* LOGIN LINK */}
        <div className="register-login-link">

          <span>
            Already have an account?
          </span>

          <button
            type="button"
            onClick={() =>
              navigate("/login")
            }
          >
            Login
          </button>

        </div>

        {/* SECURITY */}
        <p className="security-text">
          Secure access for authorized clinicians only
        </p>

      </section>

    </main>
  );
}