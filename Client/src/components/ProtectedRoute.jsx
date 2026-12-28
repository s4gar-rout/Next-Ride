import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, isLoggingOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[var(--nex-bg)] text-[var(--nex-text)]">
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--nex-border)] border-t-[var(--nex-focus-ring)]"
          aria-label="Checking authentication"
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

  return children;
}
