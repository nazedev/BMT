import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { getLayanan, isPngBannerUrl, normalizeMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Layanan & Program",
  description:
    "Daftar produk simpanan, pembiayaan syariah, cicil emas, dan layanan sosial Baitul Maal BMT Amanah Ummah.",
};

export default async function LayananPage() {
  const layananRes = await getLayanan();
  const layananList = layananRes.data || [];

  return (
    <div>
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Tamwil &amp; Maal Syariah
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#072E29] sm:text-4xl">
            Layanan &amp; Program Syariah
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-700">
            Ragam simpanan berhadiah, pembiayaan modal usaha, rumah, kendaraan, cicil emas,
            serta pengelolaan dana sosial ZIS.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {layananRes.error ? (
          <ErrorAlert message={layananRes.error} />
        ) : layananList.length === 0 ? (
          <EmptyState message="Belum ada layanan atau program yang tersedia." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {layananList.map((item, idx) => {
              const imgUrl = normalizeMediaUrl(item.gambar);
              const isGraphicBanner = isPngBannerUrl(imgUrl);
              return (
                <Link
                  key={item.id}
                  href={`/layanan/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:-translate-y-1 hover:border-teal-700/40 hover:shadow-md"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-stone-100 bg-stone-100">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.nama}
                        className={`h-full w-full transition duration-300 group-hover:scale-[1.03] ${
                          isGraphicBanner ? "object-contain bg-stone-50" : "object-cover"
                        }`}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-teal-50 px-4 text-center text-sm font-bold text-[#0C4A42]">
                        {item.nama}
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-lg bg-[#072E29]/90 px-2.5 py-1 text-xs font-extrabold text-amber-300">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#0C4A42]">
                      {item.nama}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {item.ringkasan}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-[#0C4A42]">
                      <span>Lihat Detail</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
