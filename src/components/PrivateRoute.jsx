import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function PrivateRoute({ allowedRoles, children }) {
  const location = useLocation();
  const { authReady, isAuthenticated, user } = useAuth();

  if (!authReady) {
    return <div className="page dashboard-loading">Checking your session...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    const fallbackPath = user.role === "shopOwner" ? "/dashboard/owner" : "/dashboard/user";
    return <Navigate to={fallbackPath} replace />;
  }

  return children || <Outlet />;
}

export default PrivateRoute;
