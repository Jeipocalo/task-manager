const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

/**
 * Tiny fetch wrapper that:
 *  - attaches the in-memory access token as a Bearer header,
 *  - on a 401 tries to refresh the access token (via the httpOnly cookie)
 *    once, then replays the original request.
 */
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function refresh(): Promise<boolean> {
  const res = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) return false;
  const data = await res.json();
  accessToken = data.accessToken;
  return true;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  options: RequestInit & { retry?: boolean } = {}
): Promise<T> {
  const { retry = true, ...init } = options;
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retry) {
    const ok = await refresh();
    if (ok) return api<T>(path, { ...options, retry: false });
  }

  if (!res.ok) {
    let message = "Erro na requisição";
    try {
      const body = await res.json();
      message = body.error ?? message;
    } catch {
      /* ignore */
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
