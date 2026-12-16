import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { getLayanan, normalizeMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Layanan & Program",
  description:
    "Daftar produk simpanan, pembiayaan syariah, dan layanan sosial Baitul Maal BMT Amanah Ummah.",
};

export default async function LayananPage() {
  const layananRes = await getLayanan();
  const layananList = layananRes.data || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Tamwil &amp; Maal
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Layanan &amp; Program Syariah
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Solusi simpanan, pembiayaan produktif/konsumtif, serta pengelolaan dana sosial ZIS.
        </p>
      </div>

      <div className="mt-8">
        {layananRes.error ? (
          <ErrorAlert message={layananRes.error} />
        ) : layananList.length === 0 ? (
          <EmptyState message="Belum ada layanan atau program yang tersedia." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {layananList.map((item) => {
              const imgUrl = normalizeMediaUrl(item.gambar);
              return (
                <Link
                  key={item.id}
                  href={`/layanan/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="h-48 w-full overflow-hidden bg-emerald-50">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={item.nama}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-4 text-center text-sm font-semibold text-emerald-800">
                        {item.nama}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                      {item.nama}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
                    <span className="mt-auto pt-4 text-sm font-semibold text-emerald-700">
                      Lihat Detail →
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
