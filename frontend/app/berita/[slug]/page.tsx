import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorAlert } from "@/components/StatusMessage";
import {
  formatTanggalIndonesia,
  getBerita,
  getBeritaDetail,
  normalizeMediaUrl,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getBeritaDetail(slug);
  if (!res.data) {
    return { title: "Berita Tidak Ditemukan" };
  }
  return {
    title: res.data.judul,
    description: res.data.ringkasan,
  };
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [detailRes, listRes] = await Promise.all([
    getBeritaDetail(slug),
    getBerita(1, ""),
  ]);

  if (detailRes.status === 404) {
    notFound();
  }

  if (!detailRes.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorAlert message={detailRes.error || "Gagal memuat detail berita."} />
      </div>
    );
  }

  const berita = detailRes.data;
  const imgUrl = normalizeMediaUrl(berita.gambar_sampul);
  const lainnya = (listRes.data?.results || [])
    .filter((item) => item.slug !== berita.slug)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/berita"
        className="text-sm font-semibold text-emerald-700 hover:underline"
      >
        ← Kembali ke Daftar Berita
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          {imgUrl && (
            <img
              src={imgUrl}
              alt={berita.judul}
              className="max-h-96 w-full object-cover"
            />
          )}
          <div className="p-6 sm:p-8">
            <time className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {formatTanggalIndonesia(berita.tanggal_terbit, true)} WIB
            </time>
            <h1 className="mt-2 text-2xl font-extrabold leading-snug text-slate-900 sm:text-3xl">
              {berita.judul}
            </h1>
            <p className="mt-3 text-base font-medium text-slate-600">{berita.ringkasan}</p>
            <hr className="my-6 border-slate-200" />
            <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
              {berita.isi}
            </div>
          </div>
        </article>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Berita Lainnya</h2>
            <div className="mt-4 space-y-4">
              {lainnya.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada berita lainnya.</p>
              ) : (
                lainnya.map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="block rounded-xl border border-slate-100 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                  >
                    <time className="text-xs text-emerald-700">
                      {formatTanggalIndonesia(item.tanggal_terbit)}
                    </time>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900">
                      {item.judul}
                    </h3>
                  </Link>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
