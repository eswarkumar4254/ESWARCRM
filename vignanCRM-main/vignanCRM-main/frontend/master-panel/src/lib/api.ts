const API_BASE =
  typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).replace(/\/$/, "")
    : "http://localhost:8000"

export function apiUrl(path: string): string {
  const p = path.startsWith("/") ? path : `/${path}`
  return `${API_BASE}${p}`
}

export function getToken(): string | null {
  return localStorage.getItem("master_token")
}

export function setToken(token: string): void {
  localStorage.setItem("master_token", token)
}

export function clearToken(): void {
  localStorage.removeItem("master_token")
}

export async function fetchWithAuth(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken()
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`
  return fetch(apiUrl(path), { ...options, headers })
}
