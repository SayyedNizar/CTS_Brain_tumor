import {
  authHeaders,
  handleUnauthorized,
} from "./authService";

export type StatusTone =
  | "normal"
  | "watch"
  | "warning"
  | "critical";

export interface PatientRecord {
  id: string;
  name: string;
  age: number;
  gender: "Female" | "Male" | "Other";
  totalScans: number;
  lastScanDate: string;
  latestStatus: string;
  statusTone: StatusTone;
  doctorNotes: string;
  phone?: string;
  symptoms?: string;
  referringDoctor?: string;
  priority?: string;
  createdAt?: string;
}

export interface PrescriptionData {
  id: number;
  predictionId?: number;
  medication: string;
  dosage: string;
  notes?: string;
  createdAt: string;
  doctorId?: number;
}

export interface PatientScan {
  id: string;
  predictionId?: number;
  date: string;
  status: string;
  confidence: number;
  probabilities: Record<string, number>;
  note: string;
  imagePath?: string | null;
  maskPath?: string | null;
  cropPath?: string | null;
  heatmapPath?: string | null;
  tumorAreaPercentage?: number | null;
  bbox?: { x: number; y: number; w: number; h: number } | null;
  prescription?: PrescriptionData | null;
}

export interface PatientDetail extends PatientRecord {
  assignedDoctor: string;
  clinicalNotes: string;
  scans: PatientScan[];
  prescriptions?: PrescriptionData[];
}

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const response = await fetch(`/api/v1/patients${path}`, {
    ...init,
    headers: {
      ...authHeaders(),
      ...(init.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...init.headers,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleUnauthorized();
    }

    let message =
      "Request failed. Please try again.";

    try {
      const body = await response.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      }
    } catch {
      // keep default message
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const patientService = {
  list(search = ""): Promise<PatientRecord[]> {
    const query = search.trim()
      ? `?search=${encodeURIComponent(search.trim())}`
      : "";

    return request<PatientRecord[]>(query);
  },

  create(data: {
    name: string;
    age: number;
    gender: string;
    phone: string;
    symptoms: string;
    referringDoctor: string;
    priority: string;
    clinicalNotes: string;
  }): Promise<PatientRecord> {
    return request<PatientRecord>("", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  get(identifier: string): Promise<PatientDetail> {
    return request<PatientDetail>(
      `/${encodeURIComponent(identifier)}`
    );
  },

  update(
    identifier: string,
    data: Partial<{
      name: string;
      age: number;
      gender: string;
      phone: string;
      symptoms: string;
      referringDoctor: string;
      priority: string;
      clinicalNotes: string;
    }>
  ): Promise<PatientRecord> {
    return request<PatientRecord>(
      `/${encodeURIComponent(identifier)}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },

  remove(identifier: string): Promise<void> {
    return request(
      `/${encodeURIComponent(identifier)}`,
      { method: "DELETE" }
    );
  },

  generateReport(
    predictionId: number
  ): Promise<{
    reportNumber: string;
    pdfPath: string;
  }> {
    return fetch(
      `/api/v1/reports/${predictionId}/generate`,
      {
        method: "POST",
        headers: authHeaders(),
      }
    ).then(async (response) => {
      if (!response.ok) {
        let message =
          "Report generation failed.";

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

      return response.json();
    });
  },

  addPrescription(
    patientId: string,
    data: {
      medication: string;
      dosage: string;
      notes?: string;
      prediction_id?: number;
    }
  ): Promise<PrescriptionData> {
    return request<PrescriptionData>(`/${patientId}/prescriptions`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
};

