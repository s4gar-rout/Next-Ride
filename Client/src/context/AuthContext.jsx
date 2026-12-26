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

  const login = useCallback(async (credentials) => {
    const loggedInUser = await loginRequest(credentials);
    setUser(loggedInUser || null);
    return loggedInUser;
  }, []);

  const setAuthenticatedUser = useCallback((nextUser) => {
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser: fetchUser,
      setAuthenticatedUser,
    }),
    [user, loading, login, logout, fetchUser, setAuthenticatedUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
