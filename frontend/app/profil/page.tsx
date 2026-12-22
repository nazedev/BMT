import { Building2, Calendar, Eye, History, Target, Users } from "lucide-react";
import type { Metadata } from "next";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { getPengurus, getProfil, normalizeMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Pengurus",
  description:
    "Profil lengkap, sejarah pendirian 1999, visi, misi, dan susunan pengurus periode 2026–2030 BMT Amanah Ummah.",
};

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\b(Prof|Dr|Drs|Dra|H|Hj)\./gi, "")
    .split(",")[0]
    .trim();
  return cleaned
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default async function ProfilPage() {
  const [profilRes, pengurusRes] = await Promise.all([getProfil(), getPengurus()]);
  const profil = profilRes.data;
  const pengurusList = pengurusRes.data || [];

  return (
    <div>
      {/* Editorial Header */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Profil Lembaga
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#072E29] sm:text-4xl">
            {profil?.nama || "BMT Amanah Ummah"}
          </h1>
          <p className="mt-2 max-w-3xl text-base text-slate-700">
            {profil?.tagline ||
              "Menjadi Mitra Bisnis yang Profesional, Berintegritas & Bermanfaat bagi Ummat."}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {profilRes.error ? (
          <ErrorAlert message={profilRes.error} />
        ) : profil ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-7">
                <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#072E29]">
                  <Building2 className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
                  <span>Tentang BMT Amanah Ummah</span>
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {profil.tentang}
                </p>
              </section>

              <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-[#072E29]">
                    <History className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
                    <span>Sejarah Pendirian</span>
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Berdiri 5 Oktober 1999</span>
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {profil.sejarah}
                </p>
              </section>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <section className="rounded-2xl bg-[#072E29] p-6 text-white shadow-sm sm:p-7">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  <span>Visi Lembaga</span>
                </span>
                <p className="mt-3 text-lg font-bold leading-snug text-white">
                  &ldquo;{profil.visi}&rdquo;
                </p>
              </section>

              <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-7">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700">
                  <Target className="h-4 w-4" aria-hidden="true" />
                  <span>Misi Lembaga</span>
                </span>
                <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {profil.misi_list.map((misi, idx) => (
                    <li key={idx} className="pl-1">
                      {misi}
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        ) : (
          <EmptyState message="Profil organisasi belum tersedia." />
        )}

        {/* Susunan Pengurus */}
        <section>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Tata Kelola &amp; Kepemimpinan
              </span>
              <h2 className="mt-1 flex items-center gap-2.5 text-2xl font-extrabold text-[#072E29]">
                <Users className="h-6 w-6 text-[#0C4A42]" aria-hidden="true" />
                <span>Struktur Pengurus, Pengawas &amp; DPS</span>
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Susunan resmi KSPPS BMT Amanah Ummah (Sumber: bmtaum.co.id/struktur/).
              </p>
            </div>
          </div>

          <div className="mt-6">
            {pengurusRes.error ? (
              <ErrorAlert message={pengurusRes.error} />
            ) : pengurusList.length === 0 ? (
              <EmptyState message="Data pengurus belum tersedia." />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pengurusList.map((item) => {
                  const fotoUrl = normalizeMediaUrl(item.foto);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs transition hover:border-teal-700/35"
                    >
                      {fotoUrl ? (
                        <img
                          src={fotoUrl}
                          alt={item.nama}
                          className="h-16 w-16 shrink-0 rounded-2xl border border-stone-200 object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0C4A42] text-base font-extrabold text-amber-300">
                          {getInitials(item.nama)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="break-words text-sm font-extrabold text-slate-900 sm:text-base">
                          {item.nama}
                        </h3>
                        <p className="mt-0.5 text-xs font-bold text-[#0C4A42] sm:text-sm">
                          {item.jabatan}
                        </p>
                        <p className="mt-1 inline-block rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          Periode {item.periode}
                        </p>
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
