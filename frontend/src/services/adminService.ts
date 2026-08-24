import {
  authHeaders,
  handleUnauthorized,
} from "./authService";

export type AdminUserRole = "Clinician" | "Admin";
export type AdminUserStatus = "Active" | "Inactive";

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  joined: string;
}

export interface AdminCase {
  id: string;
  fileName: string;
  result: string;
  classification: string;
  confidence: number;
  priority: string;
  status: string;
  uploadedBy: string;
  date: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  caseId: string;
  details: string;
  status: string;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  clinicians: number;
  totalPatients: number;
  totalScans: number;
  tumorDetected: number;
  pendingReview: number;
  totalReports: number;
}

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `/api/v1/admin${path}`,
    {
      ...init,
      headers: {
        ...authHeaders(),
        "Content-Type": "application/json",
        ...init.headers,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      handleUnauthorized();
    }

    let message = "Request failed.";

    try {
      const body = await response.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      }
    } catch {
      // keep default
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const adminService = {
  stats(): Promise<AdminStats> {
    return request<AdminStats>("/stats");
  },

  users(): Promise<SystemUser[]> {
    return request<SystemUser[]>("/users");
  },

  toggleUserStatus(
    userId: string
  ): Promise<SystemUser> {
    const numericId = userId.replace(/\D/g, "");

    return request<SystemUser>(
      `/users/${numericId}/status`,
      { method: "PATCH" }
    );
  },

  toggleUserRole(
    userId: string
  ): Promise<SystemUser> {
    const numericId = userId.replace(/\D/g, "");

    return request<SystemUser>(
      `/users/${numericId}/role`,
      { method: "PATCH" }
    );
  },

  deleteUser(
    userId: string
  ): Promise<{ message: string }> {
    const numericId = userId.replace(/\D/g, "");

    return request<{ message: string }>(
      `/users/${numericId}`,
      { method: "DELETE" }
    );
  },

  cases(): Promise<AdminCase[]> {
    return request<AdminCase[]>("/cases");
  },

  reports(): Promise<AdminCase[]> {
    return request<AdminCase[]>("/reports");
  },

  logs(): Promise<AuditEntry[]> {
    return request<AuditEntry[]>("/logs");
  },
};
