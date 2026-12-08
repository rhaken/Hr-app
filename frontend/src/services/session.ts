import { env } from '../config/env';
import type { LoginResponse } from '../types/auth';
import { clearAccessToken, setAccessToken } from './token';
let pending: Promise<LoginResponse> | null = null;
let generation = 0;
export function expireSession() {
  generation += 1;
  clearAccessToken();
  window.dispatchEvent(new Event('auth:expired'));
}
export function refreshSession(): Promise<LoginResponse> {
  if (!pending) {
    const started = generation;
    pending = (async () => {
      const response = await fetch(`${env.authApiUrl}/auth/refresh`, { method: 'POST', credentials: 'include' });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) expireSession();
        throw new Error('Sesi tidak dapat diperbarui. Silakan login kembali.');
      }
      const body = await response.json() as LoginResponse;
      if (started !== generation) throw new Error('Sesi dibatalkan');
      setAccessToken(body.access_token);
      return body;
    })().finally(() => { pending = null; });
  }
  return pending;
}
export async function logoutSession() {
  // Finish any rotation before revoking its replacement cookie.
  expireSession();
  await pending?.catch(() => undefined);
  const response = await fetch(`${env.authApiUrl}/auth/logout`, { method: 'POST', credentials: 'include' });
  if (!response.ok) throw new Error('Logout server gagal. Coba kembali.');
}
