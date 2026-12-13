import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { getStoredUser, getToken, setStoredUser, setToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setTokenState] = useState(() => getToken());
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    const activeToken = getToken();
    if (!activeToken) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await api.users.getNotifications();
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Keep previous count if notifications check fails transiently
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function verifySession() {
      const activeToken = getToken();
      if (!activeToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.auth.getMe();
        if (!cancelled && res.user) {
          setUser(res.user);
          setStoredUser(res.user);
          refreshUnreadCount();
        }
      } catch (err) {
        if (!cancelled && (err.status === 401 || err.status === 403 || err.status === 404)) {
          setToken(null);
          setStoredUser(null);
          setTokenState(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    verifySession();
    return () => {
      cancelled = true;
    };
  }, [refreshUnreadCount]);

  const login = useCallback(async (credentials) => {
    const res = await api.auth.login(credentials);
    setTokenState(res.token);
    setUser(res.user);
    refreshUnreadCount();
    return res;
  }, [refreshUnreadCount]);

  const register = useCallback(async (userData) => {
    return api.auth.register(userData);
  }, []);

  const googleLogin = useCallback(async (payload) => {
    const res = await api.auth.googleLogin(payload);
    setTokenState(res.token);
    setUser(res.user);
    refreshUnreadCount();
    return res;
  }, [refreshUnreadCount]);

  const logout = useCallback(() => {
    setToken(null);
    setStoredUser(null);
    setTokenState(null);
    setUser(null);
    setUnreadCount(0);
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    setStoredUser(nextUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        unreadCount,
        setUnreadCount,
        refreshUnreadCount,
        login,
        register,
        googleLogin,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
