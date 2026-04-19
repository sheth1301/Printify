import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest, authHeaders } from "../utils/api";
import { clearAuth, getStoredToken, getStoredUser, storeAuth } from "../utils/auth";

const AuthContext = createContext(null);

const resolveStoredState = () => ({
  token: getStoredToken(),
  user: getStoredUser(),
});

export function AuthProvider({ children }) {
  const [{ token, user }, setAuthState] = useState(resolveStoredState);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const syncAuth = () => setAuthState(resolveStoredState());

    window.addEventListener("storage", syncAuth);
    window.addEventListener("auth-changed", syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth-changed", syncAuth);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    if (!token) {
      if (isMounted) {
        setAuthReady(true);
      }
      return () => {
        isMounted = false;
      };
    }

    apiRequest("/api/auth/profile", {
      headers: {
        ...authHeaders(),
      },
    })
      .then((profile) => {
        storeAuth({ token, user: profile });
        if (isMounted) {
          setAuthState({ token, user: profile });
        }
      })
      .catch(() => {
        clearAuth();
        if (isMounted) {
          setAuthState({ token: "", user: null });
        }
      })
      .finally(() => {
        if (isMounted) {
          setAuthReady(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const saveSession = useCallback((session) => {
    storeAuth(session);
    setAuthState({
      token: session.token || "",
      user: session.user || null,
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    const profile = await apiRequest("/api/auth/profile", {
      headers: {
        ...authHeaders(),
      },
    });

    saveSession({ token, user: profile });
    return profile;
  }, [saveSession, token]);

  const login = useCallback(async (credentials) => {
    const session = await apiRequest("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    saveSession(session);
    return session;
  }, [saveSession]);

  const register = useCallback(async (payload) => {
    const session = await apiRequest("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    saveSession(session);
    return session;
  }, [saveSession]);

  const updateProfile = useCallback(async (payload) => {
    const profile = await apiRequest("/api/auth/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(payload),
    });

    saveSession({ token, user: profile });
    return profile;
  }, [saveSession, token]);

  const logout = useCallback(() => {
    clearAuth();
    setAuthState({ token: "", user: null });
    setAuthReady(true);
  }, []);

  const value = useMemo(() => ({
    authReady,
    isAuthenticated: Boolean(token),
    token,
    user,
    login,
    logout,
    refreshProfile,
    register,
    updateProfile,
  }), [authReady, login, logout, refreshProfile, register, token, updateProfile, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
