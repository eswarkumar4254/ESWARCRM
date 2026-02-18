/**
 * Backend API base URL. Set VITE_API_URL in .env for production.
 */
export const API_BASE =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace(/\/$/, "")
    : "http://localhost:8000";

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${p}`;
}

const ADMIN_TOKEN_KEY = "leadsense_admin_token";

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string): void {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

/** Authenticated request for admin panel (sends Bearer token). Use for /api/admin/* and protected routes. */
export function adminFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getAdminToken();
  const headers: HeadersInit = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string>),
  };
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  return fetch(apiUrl(path), { ...options, headers });
}

/** Fetch JSON from an admin endpoint. Returns { ok: true, data } or { ok: false, status, error }. Use for list/detail endpoints. */
export async function adminFetchJson<T = unknown>(path: string): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const res = await adminFetch(path);
  if (!res.ok) {
    let error = `Request failed (${res.status})`;
    try {
      const body = await res.json().catch(() => ({}));
      const detail = body?.detail;
      if (detail) error = typeof detail === "string" ? detail : Array.isArray(detail) ? detail[0]?.msg ?? String(detail) : String(detail);
    } catch {
      // ignore
    }
    return { ok: false, status: res.status, error };
  }
  try {
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, status: res.status, error: "Invalid response" };
  }
}
