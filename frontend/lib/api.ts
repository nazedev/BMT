import { cache } from "react";
import type {
  Agenda,
  Berita,
  Layanan,
  PaginatedResponse,
  Pengurus,
  Profil,
  TautanTerkait,
} from "./types";
import {
  formatTanggalIndonesia,
  getPublicApiUrl,
  isPngBannerUrl,
  normalizeMediaUrl,
} from "./utils";

export { formatTanggalIndonesia, getPublicApiUrl, isPngBannerUrl, normalizeMediaUrl };

const FETCH_TIMEOUT_MS = 15000;

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return (
      process.env.API_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:8000"
    ).replace(/\/+$/, "");
  }
  return getPublicApiUrl();
}

export async function fetchApi<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null; status: number }> {
  const baseUrl = getApiBaseUrl();
  try {
    const signal =
      options?.signal ??
      (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
        ? AbortSignal.timeout(FETCH_TIMEOUT_MS)
        : undefined);

    const res = await fetch(`${baseUrl}${path}`, {
      cache: "no-store",
      ...options,
      signal,
    });
    if (!res.ok) {
      return {
        data: null,
        error:
          res.status === 404
            ? "Data tidak ditemukan."
            : `Gagal memuat data dari server (HTTP ${res.status}).`,
        status: res.status,
      };
    }
    const data = (await res.json()) as T;
    return { data, error: null, status: res.status };
  } catch {
    return {
      data: null,
      error: "Tidak dapat terhubung ke server API. Pastikan layanan backend sedang aktif.",
      status: 0,
    };
  }
}

export const getProfil = cache(async () => fetchApi<Profil>("/api/profil/"));

export const getPengurus = cache(async () => fetchApi<Pengurus[]>("/api/pengurus/"));

export const getLayanan = cache(async () => fetchApi<Layanan[]>("/api/layanan/"));

export const getLayananDetail = cache(async (slug: string) =>
  fetchApi<Layanan>(`/api/layanan/${encodeURIComponent(slug)}/`)
);

export const getBerita = cache(async (page = 1, search = "") => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (search.trim()) {
    params.set("search", search.trim());
  }
  return fetchApi<PaginatedResponse<Berita>>(`/api/berita/?${params.toString()}`);
});

export const getBeritaDetail = cache(async (slug: string) =>
  fetchApi<Berita>(`/api/berita/${encodeURIComponent(slug)}/`)
);

export const getAgenda = cache(async (waktu: "akan-datang" | "selesai") =>
  fetchApi<Agenda[]>(`/api/agenda/?waktu=${waktu}`)
);

export const getTautan = cache(async () => fetchApi<TautanTerkait[]>("/api/tautan/"));
