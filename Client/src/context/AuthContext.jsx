import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { setUnauthorizedHandler } from "../lib/api";
import {
  getCurrentUser,
  loginUser as loginRequest,
  logoutUser as logoutRequest,
} from "../services/auth.service";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const initRequestRef = useRef(null);

  const fetchUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser || null);
      return currentUser || null;
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        setUser(null);
      }
      throw error;
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        if (!initRequestRef.current) {
          initRequestRef.current = getCurrentUser();
        }

        const currentUser = await initRequestRef.current;

        if (mounted) {
          setUser(currentUser || null);
        }
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoggingOut) return;

    const timeoutId = window.setTimeout(() => {
      setIsLoggingOut(false);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [isLoggingOut]);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await loginRequest(credentials);
    setIsLoggingOut(false);
    setUser(loggedInUser || null);
    return loggedInUser;
  }, []);

  const setAuthenticatedUser = useCallback((nextUser) => {
    if (nextUser) {
      setIsLoggingOut(false);
    }
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    setIsLoggingOut(true);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isLoggingOut,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser: fetchUser,
      setAuthenticatedUser,
    }),
    [
      user,
      loading,
      isLoggingOut,
      login,
      logout,
      fetchUser,
      setAuthenticatedUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
