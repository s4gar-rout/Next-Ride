import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import Loader from "./Loader";

export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading, isLoggingOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Loader
        size="medium"
        label="Checking admin authorization"
        fullScreen
        className="bg-[#082052] text-[#F8F0E5]"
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

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
