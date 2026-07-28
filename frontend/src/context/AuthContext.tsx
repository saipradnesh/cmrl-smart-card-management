import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '../utils/tokenStorage';
import type { AuthState, LoginRequest, OperatorProfile } from '../types';

// ── Context shape ─────────────────────────────────────────────
interface AuthContextValue extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ── Provider ──────────────────────────────────────────────────
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    operator: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: true,   // true on mount while we rehydrate from storage
  });

  /** Rehydrate auth state from persisted tokens on app start. */
  useEffect(() => {
    const rehydrate = async () => {
      const token = tokenStorage.getAccessToken();
      if (!token) {
        setState((s) => ({ ...s, isLoading: false }));
        return;
      }
      try {
        const { data } = await authApi.getProfile();
        setState({
          operator: data.data,
          accessToken: token,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        // Token may be expired — clear and let user log in
        tokenStorage.clearTokens();
        setState({ operator: null, accessToken: null, isAuthenticated: false, isLoading: false });
      }
    };
    rehydrate();
  }, []);

  const login = useCallback(async (credentials: LoginRequest) => {
    const { data } = await authApi.login(credentials);
    const { accessToken, refreshToken, operator } = data.data;
    tokenStorage.setTokens(accessToken, refreshToken);
    setState({
      operator,
      accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Swallow — we always clear client-side regardless
    } finally {
      tokenStorage.clearTokens();
      setState({ operator: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const { data } = await authApi.getProfile();
    setState((s) => ({ ...s, operator: data.data }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, logout, refreshProfile }),
    [state, login, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ── Hook ──────────────────────────────────────────────────────
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
