let accessToken: string | null = null;
// Access tokens live in memory; refresh tokens are HttpOnly cookies.
export const getAccessToken = () => accessToken;
export function setAccessToken(token: string) { accessToken = token; }
export function clearAccessToken() { accessToken = null; }
