import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  Bell,
  Settings as SettingsIcon,
  Shield,
  BarChart3,
} from "lucide-react";

import { Sidebar } from "../components/layout/Sidebar";
import type { UserSettings } from "../types";

import {
  userSettingsService,
  storageService,
} from "../services/storageService";

import { modelInfo } from "../services/predictionService";

export function SettingsPage() {
  const navigate = useNavigate();

  const [settings, setSettings] =
    useState<UserSettings | null>(null);

  const [savedMessage, setSavedMessage] =
    useState("");

  useEffect(() => {
    // Ensure default frontend storage exists.
    storageService.initializeStorage();

    const userSettings =
      userSettingsService.getSettings();

    setSettings(userSettings);
  }, []);

  const handleSettingChange = async <
    K extends keyof UserSettings
  >(
    key: K,
    value: UserSettings[K]
  ) => {
    if (!settings) {
      return;
    }

    const updated =
      userSettingsService.updateSettings({
        ...settings,
        [key]: value,
      });

    setSettings(updated);
    setSavedMessage("Settings saved");

    window.setTimeout(() => {
      setSavedMessage("");
    }, 2000);
  };

  if (!settings) {
    return (
      <div className="dashboard-layout">

        <Sidebar />

        <main className="dashboard-main">

          <p
            style={{
              padding: "20px",
              textAlign: "center",
            }}
          >
            Loading settings...
          </p>

        </main>

      </div>
    );
  }

  const settingStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 0",
    borderBottom: "1px solid #f0f2f5",
  };

  const labelStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  };

  const labelTitleStyle: React.CSSProperties = {
    color: "#06265c",
    fontSize: "14px",
    fontWeight: "500",
  };

  const labelDescStyle: React.CSSProperties = {
    color: "#7b8799",
    fontSize: "12px",
  };

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <main
        className="dashboard-main"
        style={{
          maxWidth: "800px",
          margin: "0 auto",
        }}
      >

        {/* HEADER */}

        <header className="dashboard-header">

          <div>

            <p className="dashboard-eyebrow">
              PREFERENCES
            </p>

            <h1>
              Settings
            </h1>

          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/dashboard")
            }
            aria-label="Back to dashboard"
            style={{
              background: "none",
              border: "1px solid #dce3ed",
              padding: "8px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "#06265c",
            }}
          >
            <ArrowLeft size={18} />
            Back
          </button>

        </header>

        {/* SAVE MESSAGE */}

        {savedMessage && (
          <div
            role="status"
            style={{
              background: "#d4edda",
              color: "#155724",
              padding: "12px 16px",
              borderRadius: "6px",
              marginBottom: "20px",
              fontSize: "14px",
            }}
          >
            ✓ {savedMessage}
          </div>
        )}

        {/* =========================================
            NOTIFICATIONS
        ========================================= */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "24px",
            marginBottom: "20px",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "20px",
            }}
          >

            <Bell
              size={20}
              style={{ color: "#155dcc" }}
            />

            <h3
              style={{
                color: "#06265c",
                fontSize: "16px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              Notifications
            </h3>

          </div>

          <div style={settingStyle}>

            <div style={labelStyle}>

              <span style={labelTitleStyle}>
                Enable Notifications
              </span>

              <span style={labelDescStyle}>
                Receive alerts for important events
              </span>

            </div>

            <input
              type="checkbox"
              checked={
                settings.notificationsEnabled
              }
              onChange={(event) =>
                handleSettingChange(
                  "notificationsEnabled",
                  event.target.checked
                )
              }
              style={{
                width: "18px",
                height: "18px",
                cursor: "pointer",
              }}
            />

          </div>

          {settings.notificationsEnabled && (
            <>

              <div style={settingStyle}>

                <div style={labelStyle}>

                  <span style={labelTitleStyle}>
                    Analysis Completed
                  </span>

                  <span style={labelDescStyle}>
                    Notify when MRI analysis finishes
                  </span>

                </div>

                <input
                  type="checkbox"
                  checked={
                    settings.analysisNotification
                  }
                  onChange={(event) =>
                    handleSettingChange(
                      "analysisNotification",
                      event.target.checked
                    )
                  }
                  style={{
                    width: "18px",
                    height: "18px",
                    cursor: "pointer",
                  }}
                />

              </div>

              <div style={settingStyle}>

                <div style={labelStyle}>

                  <span style={labelTitleStyle}>
                    Report Generated
                  </span>

                  <span style={labelDescStyle}>
                    Notify when reports are ready
                  </span>

                </div>

                <input
                  type="checkbox"
                  checked={
                    settings.reportGeneratedNotification
                  }
                  onChange={(event) =>
                    handleSettingChange(
                      "reportGeneratedNotification",
                      event.target.checked
                    )
                  }
                  style={{
                    width: "18px",
                    height: "18px",
                    cursor: "pointer",
                  }}
                />

              </div>

            </>
          )}

        </section>

        {/* =========================================
            PREDICTION PREFERENCES
        ========================================= */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "24px",
            marginBottom: "20px",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "20px",
            }}
          >

            <BarChart3
              size={20}
              style={{ color: "#155dcc" }}
            />

            <h3
              style={{
                color: "#06265c",
                fontSize: "16px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              Prediction Preferences
            </h3>

          </div>

          <div style={settingStyle}>

            <div style={labelStyle}>

              <span style={labelTitleStyle}>
                Confidence Threshold
              </span>

              <span style={labelDescStyle}>
                Minimum confidence level:{" "}
                {settings.confidenceThreshold}%
              </span>

            </div>

            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={settings.confidenceThreshold}
              onChange={(event) =>
                handleSettingChange(
                  "confidenceThreshold",
                  Number(event.target.value)
                )
              }
              style={{
                width: "150px",
                cursor: "pointer",
              }}
            />

          </div>

          <div style={settingStyle}>

            <div style={labelStyle}>

              <span style={labelTitleStyle}>
                Show Explainability
              </span>

              <span style={labelDescStyle}>
                Display model attention visualizations
              </span>

            </div>

            <input
              type="checkbox"
              checked={
                settings.showExplainability
              }
              onChange={(event) =>
                handleSettingChange(
                  "showExplainability",
                  event.target.checked
                )
              }
              style={{
                width: "18px",
                height: "18px",
                cursor: "pointer",
              }}
            />

          </div>

          <div style={settingStyle}>

            <div style={labelStyle}>

              <span style={labelTitleStyle}>
                Auto-Generate Reports
              </span>

              <span style={labelDescStyle}>
                Automatically create reports after analysis
              </span>

            </div>

            <input
              type="checkbox"
              checked={
                settings.autoGenerateReports
              }
              onChange={(event) =>
                handleSettingChange(
                  "autoGenerateReports",
                  event.target.checked
                )
              }
              style={{
                width: "18px",
                height: "18px",
                cursor: "pointer",
              }}
            />

          </div>

        </section>

        {/* =========================================
            PRIVACY & DATA
        ========================================= */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "24px",
            marginBottom: "20px",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "20px",
            }}
          >

            <Shield
              size={20}
              style={{ color: "#155dcc" }}
            />

            <h3
              style={{
                color: "#06265c",
                fontSize: "16px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              Privacy & Data
            </h3>

          </div>

          <div style={settingStyle}>

            <div style={labelStyle}>

              <span style={labelTitleStyle}>
                Data Retention
              </span>

              <span style={labelDescStyle}>
                Keep reports for{" "}
                {settings.dataRetentionDays} days
              </span>

            </div>

            <select
              value={settings.dataRetentionDays}
              onChange={(event) =>
                handleSettingChange(
                  "dataRetentionDays",
                  Number(event.target.value)
                )
              }
              style={{
                padding: "8px 12px",
                border: "1px solid #dce3ed",
                borderRadius: "6px",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              <option value={30}>
                30 days
              </option>

              <option value={60}>
                60 days
              </option>

              <option value={90}>
                90 days
              </option>

              <option value={180}>
                180 days
              </option>

              <option value={365}>
                1 year
              </option>

            </select>

          </div>

          <div
            style={{
              marginTop: "16px",
              padding: "12px",
              background: "#fef5e7",
              borderRadius: "6px",
            }}
          >

            <p
              style={{
                color: "#856404",
                fontSize: "13px",
                margin: 0,
              }}
            >
              ℹ️ Retention preference is stored on the
              frontend. Actual server-side deletion should
              be handled by the backend.
            </p>

          </div>

        </section>

        {/* =========================================
            APPLICATION
        ========================================= */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "24px",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "20px",
            }}
          >

            <SettingsIcon
              size={20}
              style={{ color: "#155dcc" }}
            />

            <h3
              style={{
                color: "#06265c",
                fontSize: "16px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              Application
            </h3>

          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "1fr 1fr",
              gap: "16px",
            }}
          >

            <div
              style={{
                background: "#f8fafb",
                padding: "16px",
                borderRadius: "8px",
              }}
            >

              <p
                style={{
                  color: "#7b8799",
                  fontSize: "12px",
                  margin: 0,
                  marginBottom: "6px",
                  fontWeight: "500",
                }}
              >
                Model Name
              </p>

              <p
                style={{
                  color: "#06265c",
                  fontSize: "14px",
                  fontWeight: "500",
                  margin: 0,
                }}
              >
                {modelInfo.name}
              </p>

            </div>

            <div
              style={{
                background: "#f8fafb",
                padding: "16px",
                borderRadius: "8px",
              }}
            >

              <p
                style={{
                  color: "#7b8799",
                  fontSize: "12px",
                  margin: 0,
                  marginBottom: "6px",
                  fontWeight: "500",
                }}
              >
                Model Version
              </p>

              <p
                style={{
                  color: "#06265c",
                  fontSize: "14px",
                  fontWeight: "500",
                  margin: 0,
                }}
              >
                {modelInfo.version}
              </p>

            </div>

            <div
              style={{
                background: "#f8fafb",
                padding: "16px",
                borderRadius: "8px",
              }}
            >

              <p
                style={{
                  color: "#7b8799",
                  fontSize: "12px",
                  margin: 0,
                  marginBottom: "6px",
                  fontWeight: "500",
                }}
              >
                Dataset
              </p>

              <p
                style={{
                  color: "#06265c",
                  fontSize: "14px",
                  fontWeight: "500",
                  margin: 0,
                }}
              >
                {modelInfo.dataset}
              </p>

            </div>

            <div
              style={{
                background: "#f8fafb",
                padding: "16px",
                borderRadius: "8px",
              }}
            >

              <p
                style={{
                  color: "#7b8799",
                  fontSize: "12px",
                  margin: 0,
                  marginBottom: "6px",
                  fontWeight: "500",
                }}
              >
                Input Format
              </p>

              <p
                style={{
                  color: "#06265c",
                  fontSize: "14px",
                  fontWeight: "500",
                  margin: 0,
                }}
              >
                {modelInfo.inputFormat}
              </p>

            </div>

          </div>

          <div
            style={{
              marginTop: "16px",
            }}
          >

            <p
              style={{
                color: "#7b8799",
                fontSize: "13px",
              }}
            >
              Application Version: 1.0.0
            </p>

            <p
              style={{
                color: "#7b8799",
                fontSize: "13px",
                margin: 0,
              }}
            >
              Last Updated:{" "}
              {new Date().toLocaleDateString()}
            </p>

          </div>

        </section>

      </main>

    </div>
  );
}