import {
  Activity,
  AlertTriangle,
  Brain,
  ClipboardList,
  FileText,
  LogOut,
  Settings,
  Upload,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import { logout } from "../../services/authService";

export function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="dashboard-sidebar">

      {/* BRAND */}
      <div className="sidebar-brand">

        <Brain size={25} />

        <div>
          <strong>BRAIN MRI</strong>
          <span>ANALYSIS SYSTEM</span>
        </div>

      </div>

      {/* NAVIGATION */}
      <nav className="sidebar-navigation">

        {/* DASHBOARD */}
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <Activity size={18} />
          <span>Dashboard</span>
        </NavLink>

        {/* UPLOAD */}
        <NavLink
          to="/upload"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <Upload size={18} />
          <span>Upload MRI Batch</span>
        </NavLink>

        {/* SCREENING */}
        <NavLink
          to="/screening"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <ClipboardList size={18} />
          <span>Screening</span>
        </NavLink>

        {/* PRIORITY */}
        <NavLink
          to="/priority"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <AlertTriangle size={18} />
          <span>Priority Review</span>
        </NavLink>

        {/* CASES */}
        <NavLink
          to="/cases"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <FileText size={18} />
          <span>Cases</span>
        </NavLink>

        {/* REPORTS */}
        <NavLink
          to="/reports"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <FileText size={18} />
          <span>Reports</span>
        </NavLink>

        {/* SETTINGS */}
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-item ${isActive ? "active" : ""}`
          }
        >
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>

        {/* LOGOUT */}
        <button
          type="button"
          className="sidebar-item"
          onClick={() => {
            logout();

            navigate("/login", {
              replace: true,
            });
          }}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>

      </nav>
    </aside>
  );
}