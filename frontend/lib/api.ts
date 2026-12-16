import type {
  Agenda,
  Berita,
  Layanan,
  PaginatedResponse,
  Pengurus,
  Profil,
  TautanTerkait,
} from "./types";

export function getPublicApiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
}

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

export function normalizeMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const internalUrl = (process.env.API_INTERNAL_URL || "").replace(/\/+$/, "");
  const publicUrl = getPublicApiUrl();
  if (internalUrl && url.startsWith(internalUrl)) {
    return publicUrl + url.slice(internalUrl.length);
  }
  return url;
}

export async function fetchApi<T>(
  path: string,
  options?: RequestInit
): Promise<{ data: T | null; error: string | null; status: number }> {
  const baseUrl = getApiBaseUrl();
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      cache: "no-store",
      ...options,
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

export async function getProfil() {
  return fetchApi<Profil>("/api/profil/");
}

export async function getPengurus() {
  return fetchApi<Pengurus[]>("/api/pengurus/");
}

export async function getLayanan() {
  return fetchApi<Layanan[]>("/api/layanan/");
}

export async function getLayananDetail(slug: string) {
  return fetchApi<Layanan>(`/api/layanan/${encodeURIComponent(slug)}/`);
}

export async function getBerita(page = 1, search = "") {
  const params = new URLSearchParams();
  params.set("page", String(page));
  if (search.trim()) {
    params.set("search", search.trim());
  }
  return fetchApi<PaginatedResponse<Berita>>(`/api/berita/?${params.toString()}`);
}

export async function getBeritaDetail(slug: string) {
  return fetchApi<Berita>(`/api/berita/${encodeURIComponent(slug)}/`);
}

export async function getAgenda(waktu: "akan-datang" | "selesai") {
  return fetchApi<Agenda[]>(`/api/agenda/?waktu=${waktu}`);
}

export async function getTautan() {
  return fetchApi<TautanTerkait[]>("/api/tautan/");
}

export function formatTanggalIndonesia(isoString: string, withTime = false): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  };
  if (withTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
  }
  return new Intl.DateTimeFormat("id-ID", options).format(date);
}
