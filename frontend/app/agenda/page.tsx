import { CalendarClock, CheckCircle2, Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { formatTanggalIndonesia, getAgenda } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Kegiatan",
  description: "Jadwal agenda akan datang dan arsip kegiatan BMT Amanah Ummah.",
};

function getDayMonth(isoString: string): { day: string; monthYear: string } {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return { day: "--", monthYear: "" };
  const day = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d);
  const monthYear = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
  return { day, monthYear };
}

export default async function AgendaPage() {
  const [akanDatangRes, selesaiRes] = await Promise.all([
    getAgenda("akan-datang"),
    getAgenda("selesai"),
  ]);

  const akanDatang = akanDatangRes.data || [];
  const selesai = selesaiRes.data || [];

  return (
    <div>
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Jadwal &amp; Dokumentasi
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#072E29] sm:text-4xl">
            Agenda Kegiatan
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-700">
            Agenda yang akan datang dan arsip kegiatan sosial maupun persyarikatan yang telah terlaksana.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {/* Agenda Akan Datang */}
        <section>
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
            <h2 className="text-xl font-extrabold text-[#072E29]">Agenda Akan Datang</h2>
          </div>

          <div className="mt-5">
            {akanDatangRes.error ? (
              <ErrorAlert message={akanDatangRes.error} />
            ) : akanDatang.length === 0 ? (
              <EmptyState message="Belum ada agenda mendatang yang diumumkan secara publik." />
            ) : (
              <div className="space-y-4">
                {akanDatang.map((item) => {
                  const { day, monthYear } = getDayMonth(item.waktu_mulai);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 rounded-2xl border border-teal-900/20 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                    >
                      <div className="flex w-24 shrink-0 flex-col items-center justify-center rounded-xl bg-[#0C4A42] px-3 py-3 text-center text-white">
                        <span className="text-2xl font-extrabold leading-none">{day}</span>
                        <span className="mt-1 text-[11px] font-bold uppercase text-amber-300">
                          {monthYear}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-slate-900">{item.nama_kegiatan}</h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-[#0C4A42]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{formatTanggalIndonesia(item.waktu_mulai, true)} WIB</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-700">
                            <MapPin className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                            <span>{item.tempat}</span>
                          </span>
                        </p>
                        {item.keterangan && (
                          <p className="mt-2 text-sm text-slate-700">{item.keterangan}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Agenda Sudah Terlaksana */}
        <section>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <h2 className="text-xl font-extrabold text-[#072E29]">Agenda Sudah Terlaksana</h2>
          </div>

          <div className="mt-5">
            {selesaiRes.error ? (
              <ErrorAlert message={selesaiRes.error} />
            ) : selesai.length === 0 ? (
              <EmptyState message="Belum ada catatan agenda yang sudah terlaksana." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {selesai.map((item) => {
                  const { day, monthYear } = getDayMonth(item.waktu_mulai);
                  return (
                    <div
                      key={item.id}
                      className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex h-fit w-20 shrink-0 flex-col items-center justify-center rounded-xl border border-stone-200 bg-stone-100 px-2.5 py-2.5 text-center">
                        <span className="text-xl font-extrabold leading-none text-slate-900">
                          {day}
                        </span>
                        <span className="mt-1 text-[11px] font-bold uppercase text-slate-600">
                          {monthYear}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          <CheckCircle2 className="h-3 w-3 text-[#0C4A42]" aria-hidden="true" />
                          <span>Terlaksana</span>
                        </span>
                        <h3 className="mt-1.5 text-base font-bold text-slate-900">
                          {item.nama_kegiatan}
                        </h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#0C4A42]" aria-hidden="true" />
                            <span>{formatTanggalIndonesia(item.waktu_mulai, true)} WIB</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                            <span>{item.tempat}</span>
                          </span>
                        </p>
                        {item.keterangan && (
                          <p className="mt-2 text-sm text-slate-700">{item.keterangan}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
