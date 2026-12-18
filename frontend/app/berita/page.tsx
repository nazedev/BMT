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
  const rawPage = Number(params.page || "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const query = (params.q || "").trim();

  const res = await getBerita(page, query);
  const isOutOfRangePage = res.status === 404 && page > 1;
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
    <div>
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 px-4 py-10 sm:px-6 lg:flex-row lg:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Kabar &amp; Publikasi
            </span>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#072E29] sm:text-4xl">
              Berita &amp; Informasi
            </h1>
            <p className="mt-2 max-w-2xl text-base text-slate-700">
              Publikasi kegiatan, apresiasi anggota, dan pengumuman resmi BMT Amanah Ummah.
            </p>
          </div>

          <form method="GET" action="/berita" className="flex w-full max-w-md gap-2">
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="Cari judul atau isi berita..."
              className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0C4A42] focus:outline-none focus:ring-2 focus:ring-teal-700/20"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-[#0C4A42] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#072E29]"
            >
              Cari
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {query && (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-slate-700">
            <span>
              Hasil pencarian untuk:{" "}
              <strong className="text-slate-900">&ldquo;{query}&rdquo;</strong> ({totalCount} berita)
            </span>
            <Link href="/berita" className="font-bold text-[#0C4A42] hover:underline">
              Reset Pencarian
            </Link>
          </div>
        )}

        {isOutOfRangePage ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Halaman berita {page} tidak tersedia.
            </p>
            <Link
              href={buildPageHref(1)}
              className="mt-4 inline-block rounded-xl bg-[#0C4A42] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#072E29]"
            >
              Kembali ke Halaman 1
            </Link>
          </div>
        ) : res.error ? (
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
                    className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-1 hover:border-teal-700/40 hover:shadow-md"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-stone-100 bg-stone-100">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.judul}
                          className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-teal-50 px-4 text-center text-xs font-bold text-[#0C4A42]">
                          Kabar BMT Amanah Ummah
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <time className="text-xs font-bold text-amber-700">
                        {formatTanggalIndonesia(item.tanggal_terbit)}
                      </time>
                      <h2 className="mt-1.5 line-clamp-2 text-lg font-bold text-slate-900 group-hover:text-[#0C4A42]">
                        {item.judul}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {item.ringkasan}
                      </p>
                      <span className="mt-auto pt-4 text-xs font-bold text-[#0C4A42]">
                        Baca selengkapnya →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman berita"
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
              >
                {page > 1 && (
                  <Link
                    href={buildPageHref(page - 1)}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-stone-100"
                  >
                    ← Sebelumnya
                  </Link>
                )}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={buildPageHref(p)}
                    className={`rounded-xl px-4 py-2 text-sm font-bold ${
                      p === page
                        ? "bg-[#0C4A42] text-white shadow-xs"
                        : "border border-stone-300 bg-white text-slate-800 hover:bg-stone-100"
                    }`}
                  >
                    {p}
                  </Link>
                ))}
                {page < totalPages && (
                  <Link
                    href={buildPageHref(page + 1)}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-stone-100"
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
