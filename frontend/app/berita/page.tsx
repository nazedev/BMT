import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { formatTanggalIndonesia, getBerita, normalizeMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita & Informasi",
  description: "Berita, pengumuman, dan kabar kegiatan terbaru BMT Amanah Ummah.",
};

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || "1") || 1);
  const query = (params.q || "").trim();

  const res = await getBerita(page, query);
  const beritaList = res.data?.results || [];
  const totalCount = res.data?.count || 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / 6));

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    sp.set("page", String(targetPage));
    if (query) sp.set("q", query);
    return `/berita?${sp.toString()}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Kabar Terkini
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Berita &amp; Informasi
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Publikasi kegiatan, program anggota, dan pengumuman resmi BMT Amanah Ummah.
          </p>
        </div>

        <form method="GET" action="/berita" className="flex w-full max-w-md gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Cari judul atau isi berita..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Cari
          </button>
        </form>
      </div>

      {query && (
        <div className="mt-4 flex items-center gap-3 text-sm text-slate-600">
          <span>
            Menampilkan hasil pencarian untuk: <strong className="text-slate-900">&ldquo;{query}&rdquo;</strong> ({totalCount} berita)
          </span>
          <Link href="/berita" className="font-semibold text-emerald-700 hover:underline">
            Reset
          </Link>
        </div>
      )}

      <div className="mt-8">
        {res.error ? (
          <ErrorAlert message={res.error} />
        ) : beritaList.length === 0 ? (
          <EmptyState message="Tidak ada berita yang sesuai dengan pencarian Anda." />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {beritaList.map((item) => {
                const imgUrl = normalizeMediaUrl(item.gambar_sampul);
                return (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="h-44 w-full overflow-hidden bg-slate-100">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.judul}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-emerald-50 px-4 text-center text-xs font-medium text-emerald-800">
                          BMT Amanah Ummah
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <time className="text-xs font-medium text-emerald-700">
                        {formatTanggalIndonesia(item.tanggal_terbit)}
                      </time>
                      <h2 className="mt-1.5 line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                        {item.judul}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
                    </div>
                  </Link>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman berita"
                className="mt-10 flex items-center justify-center gap-2"
              >
                {page > 1 && (
                  <Link
                    href={buildPageHref(page - 1)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    ← Sebelumnya
                  </Link>
                )}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={buildPageHref(p)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-semibold ${
                      p === page
                        ? "bg-emerald-700 text-white"
                        : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {p}
                  </Link>
                ))}
                {page < totalPages && (
                  <Link
                    href={buildPageHref(page + 1)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Berikutnya →
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
