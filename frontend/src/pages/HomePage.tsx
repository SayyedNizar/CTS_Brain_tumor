import {
  Activity,
  ArrowRight,
  Brain,
  ClipboardCheck,
  FileText,
  LockKeyhole,
  ShieldCheck,
  Stethoscope,
  Upload,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import "./HomePage.css";

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="home-page">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <nav className="home-navbar">

        <button
          type="button"
          className="home-brand"
          onClick={() => navigate("/")}
          aria-label="Brain MRI Analysis System home"
        >
          <span className="home-brand-icon">
            <Brain size={25} strokeWidth={1.8} />
          </span>

          <span className="home-brand-text">
            <strong>BRAIN MRI</strong>
            <span>ANALYSIS SYSTEM</span>
          </span>
        </button>

        <div className="home-nav-actions">

          <button
            type="button"
            className="home-nav-button home-nav-button-outline"
            onClick={() => navigate("/login")}
          >
            Clinician Login
          </button>

          <button
            type="button"
            className="home-nav-button home-nav-button-filled"
            onClick={() => navigate("/admin/login")}
          >
            Admin Login
          </button>

        </div>

      </nav>

      {/* =====================================================
          HERO
      ===================================================== */}

      <main>

        <section className="home-hero">

          <div className="home-hero-left">

            <div className="home-eyebrow">
              <span className="home-eyebrow-line" />
              AI-ASSISTED BRAIN MRI ANALYSIS
            </div>

            <h1>
              Detect.
              <br />
              Analyze.
              <br />
              <span>Clarify.</span>
            </h1>

            <p className="home-hero-description">
              A clinical decision-support platform designed to
              organize MRI intake, AI-assisted screening,
              case management, priority review and
              evidence-linked reporting in one workflow.
            </p>

            <div className="home-hero-actions">

              <button
                type="button"
                className="home-primary-button"
                onClick={() => navigate("/login")}
              >
                <Stethoscope size={18} />
                Start Clinical Session
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                className="home-secondary-button"
                onClick={() => navigate("/admin/login")}
              >
                Admin Portal
                <ArrowRight size={16} />
              </button>

            </div>

          </div>

          <div className="home-hero-right">

            <div className="home-system-card">

              <div className="home-system-card-top">

                <span className="home-live-indicator">
                  <span />
                  SYSTEM ONLINE
                </span>

                <span className="home-system-code">
                  MRI / AI
                </span>

              </div>

              <div className="home-brain-visual">

                <div className="home-brain-circle outer">
                  <div className="home-brain-circle middle">
                    <div className="home-brain-circle inner">
                      <Brain
                        size={70}
                        strokeWidth={1.2}
                      />
                    </div>
                  </div>
                </div>

              </div>

              <div className="home-system-footer">

                <div>
                  <span>WORKFLOW</span>
                  <strong>CLINICAL</strong>
                </div>

                <div>
                  <span>ANALYSIS</span>
                  <strong>AI-ASSISTED</strong>
                </div>

                <div>
                  <span>REPORTING</span>
                  <strong>GROUNDED</strong>
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* =====================================================
            ACCESS PORTALS
        ===================================================== */}

        <section className="home-portals">

          <div className="home-section-heading">

            <span>/ 01</span>

            <div>
              <p>ACCESS PORTALS</p>
              <h2>
                One system.
                <br />
                Two controlled workflows.
              </h2>
            </div>

          </div>

          <div className="home-portal-grid">

            {/* CLINICIAN */}
            <button
              type="button"
              className="home-portal-card home-clinician-card"
              onClick={() => navigate("/login")}
            >

              <div className="home-portal-top">

                <span>[01]</span>

                <span>
                  CLINICIAN
                </span>

              </div>

              <div className="home-portal-icon">
                <Stethoscope
                  size={32}
                  strokeWidth={1.5}
                />
              </div>

              <h3>
                Diagnostic
                <br />
                Workspace
              </h3>

              <p>
                Upload MRI scans, review AI-assisted
                screening results, manage cases and
                access detailed reports.
              </p>

              <span className="home-portal-link">
                ENTER CLINICAL WORKSPACE
                <ArrowRight size={16} />
              </span>

            </button>

            {/* ADMIN */}
            <button
              type="button"
              className="home-portal-card home-admin-card"
              onClick={() =>
                navigate("/admin/login")
              }
            >

              <div className="home-portal-top">

                <span>[02]</span>

                <span>
                  ADMINISTRATOR
                </span>

              </div>

              <div className="home-portal-icon">
                <ShieldCheck
                  size={32}
                  strokeWidth={1.5}
                />
              </div>

              <h3>
                System
                <br />
                Oversight
              </h3>

              <p>
                Manage clinicians, doctors, MRI cases,
                reports and audit activity through the
                administrative portal.
              </p>

              <span className="home-portal-link">
                ENTER ADMIN PORTAL
                <ArrowRight size={16} />
              </span>

            </button>

          </div>

        </section>

        {/* =====================================================
            WORKFLOW
        ===================================================== */}

        <section className="home-workflow">

          <div className="home-section-heading">

            <span>/ 02</span>

            <div>
              <p>CLINICAL WORKFLOW</p>
              <h2>
                From MRI intake
                <br />
                to actionable reporting.
              </h2>
            </div>

          </div>

          <div className="home-workflow-grid">

            <WorkflowCard
              number="01"
              icon={<Upload size={24} />}
              title="MRI Intake"
              text="Upload MRI images through the clinical intake workflow."
            />

            <WorkflowCard
              number="02"
              icon={<Activity size={24} />}
              title="AI Screening"
              text="Run the available AI-assisted screening and classification workflow."
            />

            <WorkflowCard
              number="03"
              icon={<ClipboardCheck size={24} />}
              title="Priority Review"
              text="Identify cases requiring standard or priority clinician attention."
            />

            <WorkflowCard
              number="04"
              icon={<FileText size={24} />}
              title="Reporting"
              text="Open case-specific reports with structured findings and narrative output."
            />

          </div>

        </section>

        {/* =====================================================
            SECURITY
        ===================================================== */}

        <section className="home-security">

          <div className="home-security-icon">
            <LockKeyhole size={27} />
          </div>

          <div>
            <span>
              CONTROLLED ACCESS
            </span>

            <h2>
              Built for role-based clinical workflows.
            </h2>

            <p>
              Clinicians and administrators use separate
              entry points and dedicated workflows so
              operational responsibilities remain clearly separated.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/login")}
          >
            Access System
            <ArrowRight size={16} />
          </button>

        </section>

      </main>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="home-footer">

        <div className="home-footer-brand">

          <Brain size={22} />

          <div>
            <strong>
              BRAIN MRI ANALYSIS SYSTEM
            </strong>

            <span>
              AI-Assisted Clinical Decision Support
            </span>
          </div>

        </div>

        <div className="home-footer-meta">

          <span>
            CLINICIAN ACCESS
          </span>

          <span>
            ADMIN ACCESS
          </span>

          <span>
            © {new Date().getFullYear()}
          </span>

        </div>

      </footer>

    </div>
  );
}

function WorkflowCard({
  number,
  icon,
  title,
  text,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <article className="home-workflow-card">

      <div className="home-workflow-number">
        {number}
      </div>

      <div className="home-workflow-icon">
        {icon}
      </div>

      <h3>
        {title}
      </h3>

      <p>
        {text}
      </p>

    </article>
  );
}







