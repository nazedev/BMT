import type { Metadata } from "next";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { formatTanggalIndonesia, getAgenda } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
  description: "Jadwal agenda akan datang dan arsip kegiatan BMT Amanah Ummah.",
};

export default async function AgendaPage() {
  const [akanDatangRes, selesaiRes] = await Promise.all([
    getAgenda("akan-datang"),
    getAgenda("selesai"),
  ]);

  const akanDatang = akanDatangRes.data || [];
  const selesai = selesaiRes.data || [];

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Jadwal &amp; Kegiatan
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Agenda Kegiatan</h1>
        <p className="mt-2 text-base text-slate-600">
          Daftar agenda mendatang dan dokumentasi kegiatan yang telah terlaksana.
        </p>
      </div>

      {/* Agenda Akan Datang */}
      <section>
        <h2 className="text-xl font-bold text-slate-900">Agenda Akan Datang</h2>
        <div className="mt-4">
          {akanDatangRes.error ? (
            <ErrorAlert message={akanDatangRes.error} />
          ) : akanDatang.length === 0 ? (
            <EmptyState message="Belum ada agenda yang dijadwalkan." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {akanDatang.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm"
                >
                  <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    {formatTanggalIndonesia(item.waktu_mulai, true)} WIB
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {item.nama_kegiatan}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate-600">
                    Tempat: {item.tempat}
                  </p>
                  {item.keterangan && (
                    <p className="mt-2 text-sm text-slate-600">{item.keterangan}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Agenda Sudah Terlaksana */}
      <section>
        <h2 className="text-xl font-bold text-slate-900">Agenda Sudah Terlaksana</h2>
        <div className="mt-4">
          {selesaiRes.error ? (
            <ErrorAlert message={selesaiRes.error} />
          ) : selesai.length === 0 ? (
            <EmptyState message="Belum ada catatan agenda yang sudah terlaksana." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {selesai.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <span className="inline-block rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                    Selesai · {formatTanggalIndonesia(item.waktu_mulai, true)} WIB
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-800">
                    {item.nama_kegiatan}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">Tempat: {item.tempat}</p>
                  {item.keterangan && (
                    <p className="mt-2 text-sm text-slate-600">{item.keterangan}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
