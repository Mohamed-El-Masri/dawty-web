const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7001";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("dawty_token");
}

export function setToken(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("dawty_token", token);
  }
}

export function clearToken(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("dawty_token");
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  _requireAuth = false
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers as Record<string, string>),
  };

  const token = getToken();
  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    let errMsg = "حدث خطأ أثناء الاتصال بالخادم.";
    let errCode: string | undefined;
    try {
      const data = await res.json();
      if (data?.message) errMsg = data.message;
      if (data?.code) errCode = data.code;
      if (Array.isArray(data?.errors) && data.errors.length > 0) {
        errMsg = data.errors.join(" | ");
      }
    } catch {}
    if (res.status === 401 && !headers["X-Skip-Auth-Clear"]) {
      clearToken();
    }
    throw new ApiError(res.status, errMsg, errCode);
  }

  if (res.status === 204) return null as T;
  return res.json();
}

export function getApiBaseUrl(): string {
  return API_URL;
}

export function safeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
