import { formatLocalTime } from '../utils/date';
import { Search, ChevronRight, CalendarDays, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Sidebar } from "../components/layout/Sidebar";
import {
  patientService,
  type PatientRecord,
} from "../services/patientService";

export function PatientsPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [patients, setPatients] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    patientService
      .list()
      .then((result) => {
        if (!cancelled) {
          setPatients(result);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load patients."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const processedPatients = (() => {
    let result = patients;

    const search = query.trim().toLowerCase();
    if (search) {
      result = result.filter((patient) => {
        const haystack = `${patient.id} ${patient.name}`.toLowerCase();
        return haystack.includes(search);
      });
    }

    if (filterPriority) {
      result = result.filter((patient) => patient.priority === filterPriority);
    }

    result = [...result].sort((a, b) => {
      if (sortBy === "priority") {
        const weight: Record<string, number> = { "High Priority": 3, "Urgent": 2, "Routine": 1 };
        const wA = weight[a.priority || ""] || 0;
        const wB = weight[b.priority || ""] || 0;
        if (wA !== wB) return wB - wA; // Highest priority first
      }
      
      // Default to newest (createdAt) if priority is the same or sortBy is "newest"
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return result;
  })();

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main patient-page">
        <header className="dashboard-header compact-header">
          <div>
            <p className="dashboard-eyebrow">PATIENT DIRECTORY</p>
            <h1>Patients</h1>
          </div>

          <button type="button" className="primary-action small-action" onClick={() => navigate("/patients/new")}>
            <UserPlus size={16} />
            New Patient Case
          </button>
        </header>

        <section className="panel-card patient-directory-panel">
          <div className="toolbar-row">
            <div className="search-field">
              <Search size={16} />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by Patient ID or Name"
              />
            </div>

            <div className="filter-controls" style={{ display: 'flex', gap: '12px' }}>
              <select
                className="filter-select"
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
              >
                <option value="">All Priorities</option>
                <option value="High Priority">High Priority</option>
                <option value="Urgent">Urgent</option>
                <option value="Routine">Routine</option>
              </select>

              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '13px' }}
              >
                <option value="newest">Sort by: Newest</option>
                <option value="priority">Sort by: Priority</option>
              </select>
            </div>
          </div>

          <div className="table-wrap">
            {loading && (
              <p className="table-empty-state">Loading patients…</p>
            )}

            {error && (
              <p className="table-empty-state">{error}</p>
            )}

            {!loading && !error && processedPatients.length === 0 && (
              <p className="table-empty-state">
                No patients found matching your criteria.
              </p>
            )}

            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Priority</th>
                  <th>Age / Gender</th>
                  <th>Total Scans</th>
                  <th>Last Scan Date / Time</th>
                  <th>Latest Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {processedPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td className="table-id">{patient.id}</td>
                    <td>{patient.name}</td>
                    <td>
                      <span className={`status-badge ${
                        patient.priority === 'High Priority' ? 'critical' : 
                        patient.priority === 'Urgent' ? 'warning' : 'normal'
                      }`}>
                        {patient.priority || 'Routine'}
                      </span>
                    </td>
                    <td>
                      {patient.age} / {patient.gender}
                    </td>
                    <td>{patient.totalScans}</td>
                    <td>
                      <span className="inline-date">
                        <CalendarDays size={13} />
                        {patient.lastScanDate ? formatLocalTime(patient.lastScanDate) : ''}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${patient.statusTone}`}>{patient.latestStatus}</span>
                    </td>
                    <td>
                      <button type="button" className="view-link" onClick={() => navigate(`/patients/${patient.id}`)}>
                        View Record
                        <ChevronRight size={15} />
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

