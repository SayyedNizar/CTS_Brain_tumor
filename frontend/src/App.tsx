import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { AdminAddDoctorPage } from "./pages/AdminAddDoctorPage";
import { AdminAuditPage } from "./pages/AdminAuditPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { DashboardPage } from "./pages/DashboardPage";
import { UploadBatchPage } from "./pages/UploadBatchPage";
import { PatientsPage } from "./pages/PatientsPage";
import { NewPatientCasePage } from "./pages/NewPatientCasePage";
import { PatientRecordPage } from "./pages/PatientRecordPage";
import { ReviewsPage } from "./pages/ReviewsPage";

import { ProtectedRoute } from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================================
            PUBLIC ROUTES
        ========================================= */}

        {/* User Login */}
        <Route
          path="/login"
          element={<LoginPage />}
        />

        {/* Admin Login */}
        <Route
          path="/admin/login"
          element={<AdminLoginPage />}
        />

        {/* =========================================
            ADMIN ROUTES

            Kept separate from the normal
            clinician/user ProtectedRoute. The admin
            portal only manages doctors and their logs.
        ========================================= */}

        <Route
          path="/admin/dashboard"
          element={<AdminDashboardPage />}
        />

        <Route
          path="/admin/users"
          element={<AdminUsersPage />}
        />

        <Route
          path="/admin/doctors/add"
          element={<AdminAddDoctorPage />}
        />

        <Route
          path="/admin/audit"
          element={<AdminAuditPage />}
        />

        {/* =========================================
            USER / CLINICIAN PROTECTED ROUTES
        ========================================= */}

        <Route element={<ProtectedRoute />}>

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="/reviews"
            element={<ReviewsPage />}
          />

          <Route
            path="/patients"
            element={<PatientsPage />}
          />

          <Route
            path="/patients/new"
            element={<NewPatientCasePage />}
          />

          <Route
            path="/patients/:id"
            element={<PatientRecordPage />}
          />

          <Route
            path="/batchscan"
            element={<UploadBatchPage />}
          />

        </Route>

        {/* =========================================
            ROOT ROUTE
        ========================================= */}

        <Route
          path="/"
          element={<HomePage />}
        />

        {/* =========================================
            UNKNOWN ROUTES
        ========================================= */}

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;



