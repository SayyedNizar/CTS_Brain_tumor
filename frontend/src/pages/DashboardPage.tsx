import { formatLocalTime } from '../utils/date';
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Clock3,
  UserPlus,
  TrendingUp,
  ListChecks,
} from "lucide-react";

import { Sidebar } from "../components/layout/Sidebar";
import {
  authHeaders,
  getStoredUser,
  handleUnauthorized,
} from "../services/authService";

type RecentScan = {
  patient: string;
  patientId: string | null;
  date: string;
  prediction: string;
  confidence: number;
  tone: string;
};

type ReviewQueue = {
  priority: number;
  standard: number;
  lower: number;
};

type TrendPoint = {
  date: string;
  fullDate: string;
  count: number;
};

type DashboardStats = {
  doctorName: string;
  totalPatients: number;
  flaggedScans: number;
  awaitingReview: number;
  recentAnalyses: RecentScan[];
  reviewQueue: ReviewQueue;
  analysisTrend: TrendPoint[];
};

export function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/v1/doctor/dashboard", {
      headers: authHeaders(),
    })
      .then(async (response) => {
        if (response.status === 401) {
          handleUnauthorized();
        }

        if (!response.ok) {
          throw new Error("Failed to load dashboard.");
        }

        return response.json();
      })
      .then((data: DashboardStats) => {
        if (!cancelled) {
          setStats(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const greetingName =
    stats?.doctorName ??
    getStoredUser()?.full_name ??
    "Doctor";

  const recentScans = stats?.recentAnalyses ?? [];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">Clinical Workspace</p>
            <h1>Welcome, {greetingName}</h1>
          </div>
        </header>

        <section className="dashboard-stats">
          <StatCard
            title="Total Registered Patients"
            value={error ? "—" : String(stats?.totalPatients ?? 0).padStart(2, "0")}
            icon={<Activity size={18} />}
          />
          <StatCard
            title="AI-Detected Tumors"
            value={error ? "—" : String(stats?.flaggedScans ?? 0).padStart(2, "0")}
            icon={<AlertTriangle size={18} />}
          />
          <div className="stat-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <div className="stat-card-top">
                <span>Scans Requiring Review</span>
                <div className="stat-icon"><Clock3 size={18} /></div>
              </div>
              <strong>{error ? "—" : String(stats?.awaitingReview ?? 0).padStart(2, "0")}</strong>
            </div>
            <button 
              type="button" 
              className="primary-action" 
              onClick={() => navigate("/reviews")} 
              style={{ marginTop: "16px", width: "100%", justifyContent: "center", padding: "8px" }}
            >
              Review Now
            </button>
          </div>
        </section>

        <section className="dashboard-actions">
          <button type="button" className="primary-action" onClick={() => navigate("/patients/new")}>
            <UserPlus size={18} />
            New Patient Case
          </button>
        </section>

        <div className="dashboard-metrics-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
          {/* Analysis Trend */}
          <section className="panel-card">
            <div className="panel-header">
              <div>
                <p className="section-label">PERFORMANCE</p>
                <h2>MRI Analysis Trend</h2>
              </div>
              <TrendingUp size={20} color="var(--blue-600)" />
            </div>
            
            <div className="trend-chart" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {stats?.analysisTrend?.map((point) => {
                 const max = Math.max(...(stats.analysisTrend.map(p => p.count) || [1]));
                 const width = max > 0 ? (point.count / max) * 100 : 0;
                 return (
                   <div key={point.date} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                     <span style={{ width: '40px', fontWeight: '500', color: 'var(--slate-600)', fontSize: '13px' }}>{point.date}</span>
                     <div style={{ flexGrow: 1, height: '24px', background: 'var(--slate-100)', borderRadius: '4px', overflow: 'hidden' }}>
                       <div style={{ height: '100%', width: `${width}%`, background: 'var(--blue-600)', transition: 'width 0.5s ease-out' }} />
                     </div>
                     <span style={{ width: '30px', textAlign: 'right', fontWeight: '600', fontSize: '14px' }}>{point.count}</span>
                   </div>
                 );
              })}
            </div>
          </section>

          {/* Review Priority */}
          <section className="panel-card">
            <div className="panel-header">
              <div>
                <p className="section-label">TRIAGE</p>
                <h2>Review Priority</h2>
              </div>
              <ListChecks size={20} color="var(--blue-600)" />
            </div>
            
            <div className="review-queue-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              <button type="button" className="queue-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'var(--red-50)', border: '1px solid var(--red-100)', borderRadius: '8px', cursor: 'pointer', textAlign: 'left' }} onClick={() => navigate("/patients")}>
                <span style={{ fontWeight: 600, color: 'var(--red-700)' }}>Priority Review</span>
                <span style={{ fontWeight: 700, fontSize: '16px', color: 'var(--red-800)' }}>{stats?.reviewQueue?.priority ?? 0}</span>
              </button>
              
              <button type="button" className="queue-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'var(--orange-50)', border: '1px solid var(--orange-100)', borderRadius: '8px', cursor: 'pointer', textAlign: 'left' }} onClick={() => navigate("/patients")}>
                <span style={{ fontWeight: 600, color: 'var(--orange-700)' }}>Standard Review</span>
                <span style={{ fontWeight: 700, fontSize: '16px', color: 'var(--orange-800)' }}>{stats?.reviewQueue?.standard ?? 0}</span>
              </button>
              
              <button type="button" className="queue-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px', background: 'var(--slate-50)', border: '1px solid var(--slate-200)', borderRadius: '8px', cursor: 'pointer', textAlign: 'left' }} onClick={() => navigate("/patients")}>
                <span style={{ fontWeight: 600, color: 'var(--slate-600)' }}>Lower Priority</span>
                <span style={{ fontWeight: 700, fontSize: '16px', color: 'var(--slate-700)' }}>{stats?.reviewQueue?.lower ?? 0}</span>
              </button>
            </div>
          </section>
        </div>

        <section className="panel-card">
          <div className="panel-header">
            <div>
              <p className="section-label">Recent Activity</p>
              <h2>Recent Scans</h2>
            </div>

            <button type="button" className="view-link" onClick={() => navigate("/patients")}>
              View Patients
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient Name & ID</th>
                  <th>Scan Date / Time</th>
                  <th>AI Prediction</th>
                  <th>Confidence %</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentScans.length === 0 && (
                  <tr>
                    <td colSpan={5} className="table-empty-state">
                      No scans yet. Uploaded scans will appear here.
                    </td>
                  </tr>
                )}

                {recentScans.map((scan) => (
                  <tr key={scan.patientId}>
                    <td>
                      <div className="patient-identity">
                        <strong>{scan.patient}</strong>
                        <span>{scan.patientId}</span>
                      </div>
                    </td>
                    <td>{formatLocalTime(scan.date)}</td>
                    <td>
                      <span className={`status-badge ${scan.tone}`}>{scan.prediction}</span>
                    </td>
                    <td>{scan.confidence}%</td>
                    <td>
                      <button type="button" className="view-link" onClick={() => navigate(`/patients/${scan.patientId}`)}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: ReactNode }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <strong>{value}</strong>
    </div>
  );
}
