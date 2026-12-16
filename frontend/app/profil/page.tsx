import type { Metadata } from "next";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import { getPengurus, getProfil, normalizeMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Pengurus",
  description:
    "Profil lengkap, sejarah pendirian, visi, misi, dan susunan pengurus BMT Amanah Ummah (BMT AUM).",
};

function getInitials(name: string): string {
  return name
    .split(" ")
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
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Profil Organisasi
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          {profil?.nama || "BMT Amanah Ummah"}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          {profil?.tagline ||
            "Lembaga Keuangan Mikro Syariah yang Sehat, Amanah, dan Berpihak pada Ekonomi Umat"}
        </p>
      </div>

      {profilRes.error ? (
        <ErrorAlert message={profilRes.error} />
      ) : profil ? (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Tentang Kami</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {profil.tentang}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">Sejarah Pendirian</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {profil.sejarah}
              </p>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-emerald-900/10 bg-emerald-900 p-6 text-white shadow-sm">
              <h2 className="text-lg font-bold">Visi</h2>
              <p className="mt-2 text-sm leading-relaxed text-emerald-50">{profil.visi}</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Misi</h2>
              <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
                {profil.misi_list.map((misi, idx) => (
                  <li key={idx}>{misi}</li>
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
        <h2 className="text-2xl font-bold text-slate-900">
          Struktur Pengurus, Pengawas &amp; Pengelola
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Jajaran pimpinan dan pengelola resmi BMT Amanah Ummah.
        </p>

        <div className="mt-6">
          {pengurusRes.error ? (
            <ErrorAlert message={pengurusRes.error} />
          ) : pengurusList.length === 0 ? (
            <EmptyState message="Data pengurus belum tersedia." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {pengurusList.map((item) => {
                const fotoUrl = normalizeMediaUrl(item.foto);
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    {fotoUrl ? (
                      <img
                        src={fotoUrl}
                        alt={item.nama}
                        className="h-16 w-16 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-800">
                        {getInitials(item.nama)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-slate-900">
                        {item.nama}
                      </h3>
                      <p className="text-sm font-medium text-emerald-700">{item.jabatan}</p>
                      <p className="mt-0.5 text-xs text-slate-500">Periode {item.periode}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
