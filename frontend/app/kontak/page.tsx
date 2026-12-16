import type { Metadata } from "next";
import KontakForm from "@/components/KontakForm";
import { ErrorAlert } from "@/components/StatusMessage";
import { getProfil } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description: "Alamat kantor pusat, jam layanan, dan formulir kontak resmi BMT Amanah Ummah.",
};

export default async function KontakPage() {
  const profilRes = await getProfil();
  const profil = profilRes.data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Layanan Anggota &amp; Masyarakat
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Hubungi Kami</h1>
        <p className="mt-2 text-base text-slate-600">
          Kirimkan pertanyaan, saran, atau permohonan informasi layanan BMT Amanah Ummah.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          {profilRes.error ? (
            <ErrorAlert message={profilRes.error} />
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">Informasi Kantor Pusat</h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="font-semibold text-slate-700">Alamat</dt>
                  <dd className="mt-1 text-slate-600">
                    {profil?.alamat ||
                      "Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah"}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Telepon</dt>
                  <dd className="mt-1 text-slate-600">{profil?.telepon || "(0271) 744063"}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Email</dt>
                  <dd className="mt-1 text-slate-600">{profil?.email || "recruitment@bmtaum.co.id"}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-700">Jam Layanan</dt>
                  <dd className="mt-1 text-slate-600">
                    {profil?.jam_layanan || "Belum tersedia (hubungi kantor layanan untuk informasi jam operasional)"}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <h2 className="text-lg font-bold text-slate-900">Formulir Kontak</h2>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            Isi formulir di bawah ini untuk mengirim pesan langsung ke pengurus.
          </p>
          <KontakForm />
        </div>
      </div>
    </div>
  );
}
