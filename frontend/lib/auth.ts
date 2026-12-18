import { getPublicApiUrl } from "./utils";

const ACCESS_TOKEN_KEY = "bmt_aum_access_token";
const REFRESH_TOKEN_KEY = "bmt_aum_refresh_token";

let inFlightRefresh: Promise<string | null> | null = null;

export function saveTokens(access: string, refresh?: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, access);
    if (refresh) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    }
  } catch {
    // Abaikan jika browser memblokir storage (mis. private mode ketat)
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function clearTokens(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // Abaikan kegagalan storage
  }
}

async function performRefreshToken(): Promise<string | null> {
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

async function tryRefreshToken(): Promise<string | null> {
  if (!inFlightRefresh) {
    inFlightRefresh = performRefreshToken().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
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
