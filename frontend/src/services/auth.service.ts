import { env } from '../config/env';
import type { LoginPayload, LoginResponse } from '../types/auth';
import { normalizeUser } from '../utils/normalize';
import { request } from './http';
import { setAccessToken } from './token';
import { logoutSession, refreshSession } from './session';
export const authService = {
  async login(payload: LoginPayload) {
    const result = await request<LoginResponse>(env.authApiUrl, '/auth/login', { method: 'POST', auth: false, credentials: 'include', body: JSON.stringify(payload) });
    setAccessToken(result.access_token);
    return normalizeUser(result.user);
  },
  async restore() { return normalizeUser((await refreshSession()).user); },
  async me() { return normalizeUser(await request(env.authApiUrl, '/auth/me')); },
  logout: logoutSession,
};
