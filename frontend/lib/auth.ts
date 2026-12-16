import { getPublicApiUrl } from "./api";

const ACCESS_TOKEN_KEY = "bmt_aum_access_token";
const REFRESH_TOKEN_KEY = "bmt_aum_refresh_token";

export function saveTokens(access: string, refresh?: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function tryRefreshToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(`${getPublicApiUrl()}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearTokens();
      return null;
    }
    const data = (await res.json()) as { access?: string };
    if (data.access) {
      saveTokens(data.access);
      return data.access;
    }
    clearTokens();
    return null;
  } catch {
    return null;
  }
}

export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const baseUrl = getPublicApiUrl();
  let token = getAccessToken();

  const buildHeaders = (bearer: string | null) => {
    const headers = new Headers(init.headers);
    if (bearer) {
      headers.set("Authorization", `Bearer ${bearer}`);
    }
    return headers;
  };

  let res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: buildHeaders(token),
  });

  if (res.status === 401) {
    token = await tryRefreshToken();
    if (token) {
      res = await fetch(`${baseUrl}${path}`, {
        ...init,
        headers: buildHeaders(token),
      });
    } else {
      clearTokens();
    }
  }

  return res;
}
