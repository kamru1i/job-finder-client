import {
  apiFetch,
  fetchMe,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
} from "@/lib/api";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      return;
    }

    let cancelled = false;
    fetchMe()
      .then((data) => {
        if (!cancelled) {
          setUser(data?.user || null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStoredToken(null);
          setToken(null);
          setUser(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const applySession = useCallback((session) => {
    setStoredToken(session.token);
    setToken(session.token);
    setUser(session.user);
    setLoading(false);
    return session.user;
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      return applySession(data);
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerUser(payload);
      return applySession(data);
    },
    [applySession]
  );

  const demoLogin = useCallback(
    async (role) => {
      const email =
        role === "recruiter"
          ? "recruiter@jobfinder.demo"
          : "candidate@jobfinder.demo";
      const password =
        role === "recruiter" ? "Recruiter@2026!" : "Candidate@2026!";
      return login({ email, password });
    },
    [login]
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!getStoredToken()) return null;
    const data = await apiFetch("/api/auth/me");
    setUser(data?.user || null);
    return data?.user || null;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user),
        isRecruiter: user?.role === "recruiter",
        login,
        register,
        demoLogin,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
