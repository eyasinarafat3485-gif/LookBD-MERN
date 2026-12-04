import {
  createContext,
  useCallback,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import { authClient } from '../lib/authClient.ts';
import { apiClient } from '../services/apiClient.ts';
import type {
  AuthAction,
  AuthState,
  AuthUser,
  UserRole,
} from '../types/auth.types.ts';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, isLoading: true, error: null };
    case 'AUTH_SUCCESS':
      return {
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_UNAUTHENTICATED':
    case 'AUTH_LOGOUT':
      return {
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'AUTH_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
}

function mapSessionUser(raw: Record<string, unknown>): AuthUser {
  const role: UserRole = raw.role === 'admin' ? 'admin' : 'user';
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    role,
    phone: typeof raw.phone === 'string' ? raw.phone : null,
    defaultAddress:
      typeof raw.defaultAddress === 'string' ? raw.defaultAddress : null,
    image: typeof raw.image === 'string' ? raw.image : null,
  };
}

export interface AuthContextValue extends AuthState {
  login: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<AuthUser | null>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const fetchAuthoritativeUser = useCallback(
    async (fallbackRaw: Record<string, unknown>): Promise<AuthUser> => {
      try {
        const meRes = await apiClient.get<{
          success: boolean;
          data: Record<string, unknown>;
        }>('/auth/me');
        if (meRes.data?.data) {
          return mapSessionUser(meRes.data.data);
        }
      } catch {
        // fallback to session payload
      }
      return mapSessionUser(fallbackRaw);
    },
    []
  );

  const refreshSession = useCallback(async () => {
    try {
      const res = await authClient.getSession();
      if (res.data?.user) {
        const authUser = await fetchAuthoritativeUser(
          res.data.user as unknown as Record<string, unknown>
        );
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: authUser,
        });
      } else {
        dispatch({ type: 'AUTH_UNAUTHENTICATED' });
      }
    } catch {
      dispatch({ type: 'AUTH_UNAUTHENTICATED' });
    }
  }, [fetchAuthoritativeUser]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (
      email: string,
      password: string,
      rememberMe = true
    ): Promise<AuthUser | null> => {
      dispatch({ type: 'AUTH_START' });
      const res = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });

      if (res.error || !res.data?.user) {
        dispatch({
          type: 'AUTH_ERROR',
          payload: res.error?.message || 'Invalid email or password',
        });
        return null;
      }

      const authUser = await fetchAuthoritativeUser(
        res.data.user as unknown as Record<string, unknown>
      );
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: authUser,
      });
      return authUser;
    },
    [fetchAuthoritativeUser]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<boolean> => {
      dispatch({ type: 'AUTH_START' });
      const res = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (res.error || !res.data?.user) {
        dispatch({
          type: 'AUTH_ERROR',
          payload: res.error?.message || 'Registration failed',
        });
        return false;
      }

      dispatch({
        type: 'AUTH_SUCCESS',
        payload: mapSessionUser(
          res.data.user as unknown as Record<string, unknown>
        ),
      });
      return true;
    },
    []
  );

  const logout = useCallback(async () => {
    await authClient.signOut();
    dispatch({ type: 'AUTH_LOGOUT' });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        refreshSession,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
