import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  User,
  Calendar,
  Edit2,
  Check,
  X,
} from "lucide-react";

import { Sidebar } from "../components/layout/Sidebar";
import type { UserProfile } from "../types";
import { userProfileService } from "../services/storageService";

export function ProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<UserProfile>>({});
  const [isSaving, setIsSaving] = useState(false);

  // ============================================
  // LOAD PROFILE
  // ============================================

  useEffect(() => {
    const loadProfile = () => {
      const userProfile = userProfileService.getProfile();

      if (userProfile) {
        setProfile(userProfile);
        setEditData(userProfile);
      }
    };

    loadProfile();
  }, []);

  // ============================================
  // EDIT
  // ============================================

  const handleEditClick = () => {
    setIsEditing(true);
  };

  // ============================================
  // CANCEL
  // ============================================

  const handleCancelClick = () => {
    setIsEditing(false);

    if (profile) {
      setEditData(profile);
    }
  };

  // ============================================
  // SAVE
  // ============================================

  const handleSaveClick = async () => {
    if (!editData.name || !editData.email) {
      alert("Name and email are required");
      return;
    }

    setIsSaving(true);

    try {
      // Frontend-only save simulation.
      // Backend integration can be connected later.
      await new Promise((resolve) =>
        setTimeout(resolve, 500)
      );

      const updated =
        userProfileService.updateProfile(editData);

      setProfile(updated);
      setEditData(updated);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (!profile) {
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
            Loading profile...
          </p>
        </main>
      </div>
    );
  }

  // ============================================
  // ROLE DISPLAY
  // ============================================

  const roleDisplay: Record<
    UserProfile["role"],
    string
  > = {
    clinician: "Clinician",
    radiologist: "Radiologist",
    researcher: "Researcher",
  };

  // ============================================
  // PAGE
  // ============================================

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
        {/* =====================================
            HEADER
        ====================================== */}

        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">
              ACCOUNT
            </p>

            <h1>Profile</h1>
          </div>

          <button
            className="profile-button"
            onClick={() => navigate("/dashboard")}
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

        {/* =====================================
            PROFILE CARD
        ====================================== */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "30px",
            marginBottom: "20px",
          }}
        >
          {/* PROFILE HEADER */}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "30px",
              paddingBottom: "20px",
              borderBottom: "1px solid #dce3ed",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "20px",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, #06265c 0%, #155dcc 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                }}
              >
                <User size={40} />
              </div>

              <div>
                <h2
                  style={{
                    color: "#06265c",
                    marginBottom: "4px",
                    fontSize: "22px",
                  }}
                >
                  {profile.name}
                </h2>

                <p
                  style={{
                    color: "#7b8799",
                    fontSize: "14px",
                  }}
                >
                  {roleDisplay[profile.role]}
                </p>
              </div>
            </div>

            {!isEditing && (
              <button
                onClick={handleEditClick}
                style={{
                  background: "#155dcc",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "14px",
                }}
              >
                <Edit2 size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {/* =====================================
              PROFILE INFORMATION
          ====================================== */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, 1fr)",
              gap: "20px",
              marginBottom: "20px",
            }}
          >
            {/* EMAIL */}

            <div>
              <label
                style={{
                  display: "block",
                  color: "#7b8799",
                  fontSize: "12px",
                  marginBottom: "8px",
                  fontWeight: "500",
                  textTransform: "uppercase",
                }}
              >
                <Mail
                  size={14}
                  style={{
                    marginRight: "6px",
                    display: "inline",
                  }}
                />
                Email
              </label>

              {isEditing ? (
                <input
                  type="email"
                  value={editData.email || ""}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      email: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #dce3ed",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                />
              ) : (
                <p
                  style={{
                    color: "#06265c",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  {profile.email}
                </p>
              )}
            </div>

            {/* ROLE */}

            <div>
              <label
                style={{
                  display: "block",
                  color: "#7b8799",
                  fontSize: "12px",
                  marginBottom: "8px",
                  fontWeight: "500",
                  textTransform: "uppercase",
                }}
              >
                <User
                  size={14}
                  style={{
                    marginRight: "6px",
                    display: "inline",
                  }}
                />
                Role
              </label>

              <p
                style={{
                  color: "#06265c",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {roleDisplay[profile.role]}
              </p>
            </div>

            {/* NAME */}

            <div>
              <label
                style={{
                  display: "block",
                  color: "#7b8799",
                  fontSize: "12px",
                  marginBottom: "8px",
                  fontWeight: "500",
                  textTransform: "uppercase",
                }}
              >
                Full Name
              </label>

              {isEditing ? (
                <input
                  type="text"
                  value={editData.name || ""}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      name: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "10px",
                    border: "1px solid #dce3ed",
                    borderRadius: "6px",
                    fontSize: "14px",
                  }}
                />
              ) : (
                <p
                  style={{
                    color: "#06265c",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  {profile.name}
                </p>
              )}
            </div>

            {/* MEMBER SINCE */}

            <div>
              <label
                style={{
                  display: "block",
                  color: "#7b8799",
                  fontSize: "12px",
                  marginBottom: "8px",
                  fontWeight: "500",
                  textTransform: "uppercase",
                }}
              >
                <Calendar
                  size={14}
                  style={{
                    marginRight: "6px",
                    display: "inline",
                  }}
                />
                Member Since
              </label>

              <p
                style={{
                  color: "#06265c",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {new Date(
                  profile.createdAt
                ).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* =====================================
              EDIT ACTIONS
          ====================================== */}

          {isEditing && (
            <div
              style={{
                display: "flex",
                gap: "10px",
                paddingTop: "20px",
                borderTop:
                  "1px solid #dce3ed",
              }}
            >
              <button
                onClick={handleSaveClick}
                disabled={isSaving}
                style={{
                  background: "#27ae60",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "6px",
                  cursor: isSaving
                    ? "not-allowed"
                    : "pointer",
                  opacity: isSaving ? 0.6 : 1,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Check size={16} />

                {isSaving
                  ? "Saving..."
                  : "Save Changes"}
              </button>

              <button
                onClick={handleCancelClick}
                style={{
                  background: "#e74c3c",
                  color: "white",
                  border: "none",
                  padding: "10px 20px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}
        </section>

        {/* =====================================
            SECURITY
        ====================================== */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "30px",
            marginBottom: "20px",
          }}
        >
          <h3
            style={{
              color: "#06265c",
              marginBottom: "15px",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Security
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, 1fr)",
              gap: "15px",
            }}
          >
            <div
              style={{
                background: "#f8fafb",
                padding: "15px",
                borderRadius: "8px",
              }}
            >
              <p
                style={{
                  color: "#7b8799",
                  fontSize: "12px",
                  marginBottom: "8px",
                  fontWeight: "500",
                }}
              >
                Password Status
              </p>

              <p
                style={{
                  color: "#27ae60",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                ✓ Secure
              </p>
            </div>

            <div
              style={{
                background: "#f8fafb",
                padding: "15px",
                borderRadius: "8px",
              }}
            >
              <p
                style={{
                  color: "#7b8799",
                  fontSize: "12px",
                  marginBottom: "8px",
                  fontWeight: "500",
                }}
              >
                Two-Factor Auth
              </p>

              <p
                style={{
                  color: "#7b8799",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                Not enabled
              </p>
            </div>
          </div>
        </section>

        {/* =====================================
            ACCOUNT INFORMATION
        ====================================== */}

        <section
          style={{
            background: "white",
            borderRadius: "12px",
            padding: "30px",
          }}
        >
          <h3
            style={{
              color: "#06265c",
              marginBottom: "15px",
              fontSize: "18px",
              fontWeight: "600",
            }}
          >
            Account Information
          </h3>

          <p
            style={{
              color: "#7b8799",
              fontSize: "14px",
              lineHeight: "1.6",
            }}
          >
            Last login: Today at{" "}
            {new Date().toLocaleTimeString(
              "en-US",
              {
                hour: "2-digit",
                minute: "2-digit",
              }
            )}
            <br />
            Account status: Active
            <br />
            Email verified: Yes
          </p>
        </section>
      </main>
    </div>
  );
}