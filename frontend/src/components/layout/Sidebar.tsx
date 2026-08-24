import {
  Activity,
  Brain,
  FolderOpen,
  Layers,
  LogOut,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

import { logout } from "../../services/authService";

export function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <Brain size={25} />

        <div>
          <strong>BRAIN MRI</strong>
          <span>ANALYSIS SYSTEM</span>
        </div>
      </div>

      <nav className="sidebar-navigation">
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}>
          <Activity size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/patients" className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}>
          <FolderOpen size={18} />
          <span>Patients</span>
        </NavLink>

        <NavLink to="/batchscan" className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}>
          <Layers size={18} />
          <span>Batch Scan</span>
        </NavLink>

        <button type="button" className="sidebar-item logout-button" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </nav>
    </aside>
  );
}




