import { getAccessToken } from "./token";
import { expireSession, refreshSession } from "./session";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = RequestInit & { auth?: boolean };

export async function requestResponse(
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
): Promise<Response> {
  const headers = new Headers(options.headers);
  const isForm = options.body instanceof FormData;
  if (!isForm && options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.auth !== false) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const usedToken = getAccessToken();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  } catch {
    throw new ApiError("Tidak dapat terhubung ke server. Periksa URL API dan koneksi backend.", 0);
  }

  if (response.status === 401 && options.auth !== false) {
    if (getAccessToken() === usedToken) await refreshSession();
    const token = getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    response = await fetch(`${baseUrl}${path}`, { ...options, headers });
    if (response.status === 401) expireSession();
  }
  return response;
}

export async function request<T>(baseUrl: string, path: string, options: RequestOptions = {}): Promise<T> {
  const response = await requestResponse(baseUrl, path, options);
  if (response.status === 204) return undefined as T;
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "string"
        ? payload
        : payload?.message || payload?.error || `Request gagal (${response.status})`;
    throw new ApiError(Array.isArray(message) ? message.join(", ") : String(message), response.status);
  }
  return payload as T;
}

export function queryString(values: Record<string, string | number | boolean | undefined>) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `?${query}` : "";
}
