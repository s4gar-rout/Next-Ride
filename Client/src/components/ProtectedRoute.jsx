import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Loader from "./Loader";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, isLoggingOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Loader
        size="medium"
        label="Checking authentication"
        fullScreen
        className="text-[var(--nex-focus-ring)]"
      />
    );
  }

  if (!isAuthenticated) {
    return isLoggingOut ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate to="/login" state={{ from: location }} replace />
    );
  }

  return children;
}
