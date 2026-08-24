import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "../components/layout/Sidebar";
import { authHeaders, handleUnauthorized } from "../services/authService";
import { ChevronRight } from "lucide-react";

type ReviewScan = {
  id: number;
  patientId: string;
  patientName: string;
  date: string;
  predictedClass: string;
  confidence: number;
};

export function ReviewsPage() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<ReviewScan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/doctor/reviews", { headers: authHeaders() })
      .then((res) => {
        if (res.status === 401) handleUnauthorized();
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data) => {
        setReviews(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">Triage</p>
            <h1>Scans Requiring Review</h1>
            <p>Patients cases with low confidence scores needing further investigation.</p>
          </div>
        </header>

        <section className="panel-card" style={{ marginTop: "24px" }}>
          {loading ? (
            <p>Loading...</p>
          ) : reviews.length === 0 ? (
            <p>No scans currently require review.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Prediction</th>
                    <th>Confidence</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((scan) => (
                    <tr key={scan.id}>
                      <td>
                        <strong>{scan.patientName}</strong> <br />
                        <span style={{ fontSize: "12px", color: "var(--slate-500)" }}>{scan.patientId}</span>
                      </td>
                      <td>{new Date(scan.date).toLocaleDateString()}</td>
                      <td>
                        <span className="status-badge warning">{scan.predictedClass}</span>
                      </td>
                      <td>
                        <span style={{ color: "var(--red-600)", fontWeight: "bold" }}>
                          {Math.round(scan.confidence * 100)}%
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="secondary-action small-action"
                          onClick={() => navigate(`/patients/${scan.patientId}`)}
                        >
                          View Details <ChevronRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

