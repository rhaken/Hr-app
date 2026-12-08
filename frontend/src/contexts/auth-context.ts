import { createContext, useContext } from 'react';
import type { AuthUser, LoginPayload } from '../types/auth';
interface AuthContextValue { user: AuthUser | null; loading: boolean; login: (payload: LoginPayload) => Promise<void>; logout: () => Promise<void>; }
export const AuthContext = createContext<AuthContextValue | null>(null);
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return value;
}
