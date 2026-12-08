import { useEffect, useState } from 'react';
import type { AuthUser, LoginPayload } from '../types/auth';
import { authService } from '../services/auth.service';
import { AuthContext } from './auth-context';
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const expired = () => setUser(null);
    window.addEventListener('auth:expired', expired);
    void authService.restore().then(value => { if (active) setUser(value); }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; window.removeEventListener('auth:expired', expired); };
  }, []);
  async function login(payload: LoginPayload) { setUser(await authService.login(payload)); }
  async function logout() { await authService.logout(); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
