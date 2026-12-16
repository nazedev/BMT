import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorAlert } from "@/components/StatusMessage";
import { getLayananDetail, normalizeMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await getLayananDetail(slug);
  if (!res.data) {
    return { title: "Layanan Tidak Ditemukan" };
  }
  return {
    title: res.data.nama,
    description: res.data.ringkasan,
  };
}

export default async function LayananDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await getLayananDetail(slug);

  if (res.status === 404) {
    notFound();
  }

  if (!res.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <ErrorAlert message={res.error || "Gagal memuat detail layanan."} />
      </div>
    );
  }

  const layanan = res.data;
  const imgUrl = normalizeMediaUrl(layanan.gambar);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/layanan"
        className="text-sm font-semibold text-emerald-700 hover:underline"
      >
        ← Kembali ke Daftar Layanan
      </Link>

      <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {imgUrl && (
          <img
            src={imgUrl}
            alt={layanan.nama}
            className="max-h-96 w-full object-cover"
          />
        )}
        <div className="p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {layanan.nama}
          </h1>
          <p className="mt-3 text-base font-medium text-emerald-800">{layanan.ringkasan}</p>
          <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
            {layanan.deskripsi}
          </div>

          <div className="mt-8 rounded-xl bg-emerald-50 p-5">
            <p className="text-sm font-semibold text-emerald-950">
              Tertarik menggunakan layanan ini?
            </p>
            <p className="mt-1 text-sm text-emerald-800">
              Silakan kunjungi kantor layanan terdekat atau kirim pesan melalui halaman kontak.
            </p>
            <Link
              href="/kontak"
              className="mt-3 inline-block rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
