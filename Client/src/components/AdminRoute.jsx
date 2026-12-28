import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function AdminRoute({ children }) {
  const { user, isAuthenticated, loading, isLoggingOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#082052]">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#F8F0E5]"
          aria-label="Checking admin authorization"
        />
      </main>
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
