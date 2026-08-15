import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "../services/authService";

export function ProtectedRoute() {
  const authenticated = isAuthenticated();

  if (!authenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}