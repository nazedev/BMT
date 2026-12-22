import { ArrowLeft, Layers, PhoneCall } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorAlert } from "@/components/StatusMessage";
import { getLayananDetail, isPngBannerUrl, normalizeMediaUrl } from "@/lib/api";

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
  const isGraphicBanner = isPngBannerUrl(imgUrl);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/layanan"
        className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0C4A42] hover:underline"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
        <span>Kembali ke Daftar Layanan</span>
      </Link>

      <article className="mt-6 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs">
        {imgUrl && (
          <div className="aspect-[16/9] w-full overflow-hidden border-b border-stone-100 bg-stone-100">
            <img
              src={imgUrl}
              alt={layanan.nama}
              className={`h-full w-full ${
                isGraphicBanner ? "object-contain bg-stone-50" : "object-cover"
              }`}
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-[#0C4A42]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Layanan BMT Amanah Ummah</span>
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-[#072E29] sm:text-3xl">
            {layanan.nama}
          </h1>
          <p className="mt-3 text-base font-semibold text-slate-700">{layanan.ringkasan}</p>
          <hr className="my-6 border-stone-200" />
          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
            {layanan.deskripsi}
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal-900/15 bg-teal-50/70 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-extrabold text-[#072E29]">
                Ingin mengetahui persyaratan layanan ini?
              </p>
              <p className="mt-1 text-sm text-slate-700">
                Hubungi kantor layanan terdekat atau kirim pertanyaan melalui halaman kontak.
              </p>
            </div>
            <Link
              href="/kontak"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#0C4A42] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#072E29]"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Hubungi Kami</span>
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
