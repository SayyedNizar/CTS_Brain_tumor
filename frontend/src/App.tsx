import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { RegisterPage } from "./pages/RegisterPage";
import { LoginPage } from "./pages/LoginPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminAddDoctorPage } from "./pages/AdminAddDoctorPage";
import { AdminCasesPage } from "./pages/AdminCasesPage";
import { AdminReportsPage } from "./pages/AdminReportsPage";
import { AdminAuditPage } from "./pages/AdminAuditPage";
import { DashboardPage } from "./pages/DashboardPage";
import { UploadBatchPage } from "./pages/UploadBatchPage";
import { ScreeningPage } from "./pages/ScreeningPage";
import { PriorityReviewPage } from "./pages/PriorityReviewPage";
import { CaseAnalysisPage } from "./pages/CaseAnalysisPage";
import { ReportPage } from "./pages/ReportPage";
import { ReportsPage } from "./pages/ReportsPage";
import { EvidencePage } from "./pages/EvidencePage";
import { ClinicianReviewPage } from "./pages/ClinicianReviewPage";
import { CaseHistoryPage } from "./pages/CaseHistoryPage";
import { SettingsPage } from "./pages/SettingsPage";


import { ProtectedRoute } from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================================
            PUBLIC ROUTES
        ========================================= */}

        {/* User Registration */}
        <Route
          path="/register"
          element={<RegisterPage />}
        />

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
            clinician/user ProtectedRoute.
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
          path="/admin/cases"
          element={<AdminCasesPage />}
        />

        <Route
          path="/admin/reports"
          element={<AdminReportsPage />}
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

          {/* MRI Upload */}
          <Route
            path="/upload"
            element={<UploadBatchPage />}
          />

          {/* Screening */}
          <Route
            path="/screening"
            element={<ScreeningPage />}
          />

          {/* Priority Review */}
          <Route
            path="/priority"
            element={<PriorityReviewPage />}
          />

          {/* =====================================
              CASE HISTORY
          ===================================== */}

          <Route
            path="/cases"
            element={<CaseHistoryPage />}
          />

          {/* Alias */}
          <Route
            path="/history"
            element={<CaseHistoryPage />}
          />

          {/* =====================================
              REPORT LIST
          ===================================== */}

          <Route
            path="/reports"
            element={<ReportsPage />}
          />

          {/* =====================================
              INDIVIDUAL CASE REPORT

              Example:
              /cases/MRI001/report
          ===================================== */}

          <Route
            path="/cases/:caseId/report"
            element={<ReportPage />}
          />

          {/* =====================================
              CASE ANALYSIS

              Example:
              /cases/MRI001
          ===================================== */}

          <Route
            path="/cases/:caseId"
            element={<CaseAnalysisPage />}
          />

          {/* =====================================
              EVIDENCE

              Example:
              /cases/MRI001/evidence
          ===================================== */}

          <Route
            path="/cases/:caseId/evidence"
            element={<EvidencePage />}
          />

          {/* =====================================
              CLINICIAN REVIEW

              Example:
              /cases/MRI001/review
          ===================================== */}

          <Route
            path="/cases/:caseId/review"
            element={<ClinicianReviewPage />}
          />

          {/* =====================================
              SETTINGS
          ===================================== */}

          <Route
            path="/settings"
            element={<SettingsPage />}
          />

        </Route>

        {/* =========================================
            ROOT ROUTE
        ========================================= */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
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