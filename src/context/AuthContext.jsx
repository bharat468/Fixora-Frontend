import { createContext, useContext, useEffect, useState } from 'react';
import {
  getProfile,
  loginUser,
  registerUser,
  resetPin as resetPinRequest,
  registerProvider as registerProviderRequest,
} from '../lib/api';

const storageKey = 'fixora-session';
const AuthContext = createContext(null);

const readSession = () => {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const initialSession = readSession();
  const [user, setUser] = useState(initialSession?.user || null);
  const [token, setToken] = useState(initialSession?.token || '');
  const [loading, setLoading] = useState(Boolean(initialSession?.token));
  const [authError, setAuthError] = useState('');

  const persistSession = (session) => {
    setUser(session.user);
    setToken(session.token);
    localStorage.setItem(storageKey, JSON.stringify(session));
    localStorage.setItem('fixora-token', session.token);
  };

  const clearSession = () => {
    setUser(null);
    setToken('');
    setAuthError('');
    localStorage.removeItem(storageKey);
    localStorage.removeItem('fixora-token');
  };

  const refreshProfile = async () => {
    const response = await getProfile();
    const nextUser = response.data;

    setUser(nextUser);
    if (token) {
      localStorage.setItem(storageKey, JSON.stringify({ token, user: nextUser }));
    }

    return nextUser;
  };

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      if (!initialSession?.token) {
        setLoading(false);
        return;
      }

      try {
        const response = await getProfile();
        if (!active) {
          return;
        }

        const nextUser = response.data;
        setUser(nextUser);
        setToken(initialSession.token);
        localStorage.setItem(storageKey, JSON.stringify({ token: initialSession.token, user: nextUser }));
        localStorage.setItem('fixora-token', initialSession.token);
      } catch (error) {
        if (active) {
          clearSession();
          setAuthError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    hydrate();

    return () => {
      active = false;
    };
  }, []);

  const login = async (payload) => {
    const response = await loginUser(payload);
    persistSession(response.data);
    return response.data;
  };

  const register = async (payload) => {
    const response = await registerUser(payload);
    persistSession(response.data);
    return response.data;
  };

  const resetPin = async (payload) => resetPinRequest(payload);

  const registerProvider = async (payload) => {
    const response = await registerProviderRequest(payload);
    await refreshProfile();
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        setAuthError,
        login,
        register,
        resetPin,
        registerProvider,
        refreshProfile,
        logout: clearSession,
        isAuthenticated: Boolean(token),
        isProvider: user?.role === 'provider',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}