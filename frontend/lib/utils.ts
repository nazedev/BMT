export function getPublicApiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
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

export function isPngBannerUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.split("?")[0].toLowerCase().endsWith(".png");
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
