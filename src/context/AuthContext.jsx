import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const persistAuth = useCallback((token, profile) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
    setUser(profile);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setInitializing(false);
      return;
    }

    let cancelled = false;
    authApi
      .me()
      .then((profile) => {
        if (!cancelled) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
          setUser(profile);
        }
      })
      .catch(() => {
        if (!cancelled) logout();
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [logout]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('nhaminh:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('nhaminh:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    persistAuth(res.token, res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await authApi.register(payload);
    persistAuth(res.token, res.user);
    return res.user;
  };

  const normalizedRole = (user?.role || '').toLowerCase();
  const value = {
    user,
    initializing,
    isAuthenticated: Boolean(user),
    isAdmin: normalizedRole === 'admin',
    isStaffOrAdmin: ['admin', 'staff', 'barista', 'server'].includes(normalizedRole),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
