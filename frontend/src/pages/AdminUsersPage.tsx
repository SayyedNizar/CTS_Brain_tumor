import {
  Search,
  UserCheck,
  UserX,
  Shield,
  Users,
  LogOut,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  adminService,
  type SystemUser,
} from "../services/adminService";

export function AdminUsersPage() {
  const navigate = useNavigate();

  const [users, setUsers] =
    useState<SystemUser[]>([]);

  const [search, setSearch] =
    useState("");

  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .users()
      .then(setUsers)
      .catch((err: unknown) =>
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load users."
        )
      );
  }, []);

  const [roleFilter, setRoleFilter] =
    useState("All Roles");

  const [statusFilter, setStatusFilter] =
    useState("All Status");

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        [
          user.id,
          user.name,
          user.email,
          user.role,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesRole =
        roleFilter === "All Roles" ||
        user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        user.status === statusFilter;

      return (
        matchesSearch &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [
    users,
    search,
    roleFilter,
    statusFilter,
  ]);

  const toggleUserStatus = async (
    userId: string
  ) => {
    try {
      const updated =
        await adminService.toggleUserStatus(
          userId
        );

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? updated : user
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update status."
      );
    }
  };

  const toggleUserRole = async (
    userId: string
  ) => {
    try {
      const updated =
        await adminService.toggleUserRole(
          userId
        );

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? updated : user
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update role."
      );
    }
  };

  const deleteUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await adminService.deleteUser(userId);
      setUsers((currentUsers) => currentUsers.filter((u) => u.id !== userId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    }
  };

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const clinicianCount = users.filter(
    (user) => user.role === "Clinician"
  ).length;

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}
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
            <Users size={18} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className="admin-nav-item active"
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

          <div>

            <p className="admin-eyebrow">
              USER ADMINISTRATION
            </p>

            <h1>
              User Management
            </h1>

            <p>
              Manage clinician and administrator accounts.
            </p>

            {error && (
              <p
                className="form-error"
                role="alert"
              >
                {error}
              </p>
            )}

          </div>

        </header>

        {/* SUMMARY */}
        <section className="admin-stat-grid">

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Users size={21} />
            </div>

            <div>
              <span>
                Total Users
              </span>

              <strong>
                {users.length}
              </strong>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <UserCheck size={21} />
            </div>

            <div>
              <span>
                Active Users
              </span>

              <strong>
                {activeUsers}
              </strong>
            </div>

          </div>

          <div className="admin-stat-card">

            <div className="admin-stat-icon">
              <Shield size={21} />
            </div>

            <div>
              <span>
                Clinicians
              </span>

              <strong>
                {clinicianCount}
              </strong>
            </div>

          </div>

        </section>

        {/* FILTERS */}
        <section className="admin-panel">

          <div className="admin-user-toolbar">

            <div className="admin-search-box">

              <Search size={16} />

              <input
                type="search"
                placeholder="Search name, email or user ID..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

            </div>

            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value)
              }
              className="admin-filter-select"
            >
              <option>
                All Roles
              </option>

              <option>
                Clinician
              </option>

              <option>
                Admin
              </option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="admin-filter-select"
            >
              <option>
                All Status
              </option>

              <option>
                Active
              </option>

              <option>
                Inactive
              </option>
            </select>

          </div>

        </section>

        {/* USER TABLE */}
        <section className="admin-panel">

          <div className="admin-panel-header">

            <div>
              <p className="section-label">
                REGISTERED ACCOUNTS
              </p>

              <h2>
                Users
              </h2>
            </div>

            <span className="admin-user-count">
              {filteredUsers.length} users
            </span>

          </div>

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredUsers.map(
                  (user) => (

                    <tr key={user.id}>

                      <td>
                        <strong>
                          {user.id}
                        </strong>
                      </td>

                      <td>
                        {user.name}
                      </td>

                      <td>
                        {user.email}
                      </td>

                      <td>

                        <span
                          className={`admin-role-badge ${user.role.toLowerCase()}`}
                        >
                          {user.role}
                        </span>

                      </td>

                      <td>

                        <span
                          className={`admin-status-badge ${user.status.toLowerCase()}`}
                        >
                          {user.status}
                        </span>

                      </td>

                      <td>
                        {user.joined}
                      </td>

                      <td>

                        <div className="admin-action-group">

                          <button
                            type="button"
                            className="admin-action-button"
                            onClick={() =>
                              toggleUserStatus(
                                user.id
                              )
                            }
                          >
                            {user.status ===
                            "Active" ? (
                              <>
                                <UserX size={13} />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck size={13} />
                                Activate
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            className="admin-action-button secondary"
                            onClick={() =>
                              toggleUserRole(
                                user.id
                              )
                            }
                          >
                            <Shield size={13} />
                            Change Role
                          </button>

                          <button
                            type="button"
                            className="admin-action-button secondary"
                            onClick={() =>
                              deleteUser(
                                user.id
                              )
                            }
                            style={{ color: "red", borderColor: "red" }}
                          >
                            <UserX size={13} />
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

            {filteredUsers.length === 0 && (
              <div className="admin-empty">
                No users found.
              </div>
            )}

          </div>

        </section>

      </main>
    </div>
  );
}