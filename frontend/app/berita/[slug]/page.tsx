import { ArrowLeft, Calendar, Clock, Newspaper } from "lucide-react";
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
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/berita"
        className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0C4A42] hover:underline"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
        <span>Kembali ke Indeks Berita</span>
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <article className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs lg:col-span-8">
          {imgUrl && (
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-stone-100 bg-stone-100">
              <img
                src={imgUrl}
                alt={berita.judul}
                className="h-full w-full object-cover object-top"
              />
            </div>
          )}
          <div className="p-6 sm:p-8">
            <time className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{formatTanggalIndonesia(berita.tanggal_terbit, true)} WIB</span>
            </time>
            <h1 className="mt-2 text-2xl font-extrabold leading-snug text-[#072E29] sm:text-3xl">
              {berita.judul}
            </h1>
            <p className="mt-3 text-base font-semibold text-slate-700">{berita.ringkasan}</p>
            <hr className="my-6 border-stone-200" />
            <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
              {berita.isi}
            </div>
          </div>
        </article>

        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#072E29]">
              <Newspaper className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
              <span>Berita Lainnya</span>
            </h2>
            <div className="mt-4 space-y-3">
              {lainnya.length === 0 ? (
                <p className="text-sm text-slate-600">Belum ada berita lainnya.</p>
              ) : (
                lainnya.map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="block rounded-xl border border-stone-200 p-3.5 transition hover:border-teal-700/40 hover:bg-teal-50/40"
                  >
                    <time className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{formatTanggalIndonesia(item.tanggal_terbit)}</span>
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
