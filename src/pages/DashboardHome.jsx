import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DashboardHome() {
  const { authReady, isAuthenticated, user } = useAuth();

  if (!authReady) {
    return <div className="page dashboard-loading">Loading dashboard...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role === "shopOwner") {
    return <Navigate to="/dashboard/owner" replace />;
  }

  return <Navigate to="/dashboard/user" replace />;
}

export default DashboardHome;
