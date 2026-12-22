import { Building2, Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import type { Metadata } from "next";
import KontakForm from "@/components/KontakForm";
import { ErrorAlert } from "@/components/StatusMessage";
import { getProfil } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description: "Alamat kantor pusat, jaringan 7 cabang, dan formulir kontak resmi BMT Amanah Ummah.",
};

const KANTOR_CABANG = [
  { nama: "Cabang Sukoharjo", telp: "(0271) 593351", lokasi: "Johosari, Joho, Sukoharjo" },
  { nama: "Cabang Weru", telp: "(0273) 5331301", lokasi: "Jl. Raya Jatingarang, Weru, Sukoharjo" },
  { nama: "Cabang Polokarto", telp: "(0271) 610052", lokasi: "Jatisobo, Polokarto, Sukoharjo" },
  { nama: "Cabang Banyudono", telp: "(0276) 3280437", lokasi: "Ketaon, Banyudono, Boyolali" },
  { nama: "Cabang Ngemplak", telp: "(0271) 722510", lokasi: "Sawahan, Ngemplak, Boyolali" },
  { nama: "Cabang Cepogo", telp: "(0276) 3281664", lokasi: "Sukabumi, Cepogo, Boyolali" },
  { nama: "Cabang Ampel", telp: "(0276) 3289191", lokasi: "Jl. Boyolali–Ampel, Boyolali" },
];

export default async function KontakPage() {
  const profilRes = await getProfil();
  const profil = profilRes.data;

  return (
    <div>
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
            Layanan Anggota &amp; Masyarakat
          </span>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#072E29] sm:text-4xl">
            Hubungi Kami
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-700">
            Informasi kontak Kantor Pusat, jaringan kantor cabang, dan formulir pesan resmi.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            {profilRes.error ? (
              <ErrorAlert message={profilRes.error} />
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#072E29]">
                  <Building2 className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
                  <span>Kantor Pusat Kartasura</span>
                </h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="flex items-center gap-1.5 font-bold text-slate-900">
                      <MapPin className="h-4 w-4 text-[#0C4A42]" aria-hidden="true" />
                      <span>Alamat</span>
                    </dt>
                    <dd className="mt-1 pl-5.5 text-slate-700">
                      {profil?.alamat ||
                        "Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169"}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Phone className="h-4 w-4 text-[#0C4A42]" aria-hidden="true" />
                      <span>Telepon Resmi</span>
                    </dt>
                    <dd className="mt-1 pl-5.5 font-semibold text-[#0C4A42]">
                      {profil?.telepon || "(0271) 744063"}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Mail className="h-4 w-4 text-[#0C4A42]" aria-hidden="true" />
                      <span>Email Publikasi Resmi</span>
                    </dt>
                    <dd className="mt-1 break-all pl-5.5 text-slate-700">
                      {profil?.email || "recruitment@bmtaum.co.id"}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 font-bold text-slate-900">
                      <Clock className="h-4 w-4 text-[#0C4A42]" aria-hidden="true" />
                      <span>Jam Layanan</span>
                    </dt>
                    <dd className="mt-1 pl-5.5 text-slate-700">
                      {profil?.jam_layanan ||
                        "Belum tersedia secara eksplisit di situs resmi (hubungi kantor layanan terdekat)."}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#072E29]">
                <MapPin className="h-4.5 w-4.5 text-amber-700" aria-hidden="true" />
                <span>Jaringan 7 Kantor Cabang (bmtaum.co.id)</span>
              </h2>
              <ul className="mt-4 divide-y divide-stone-100 text-xs sm:text-sm">
                {KANTOR_CABANG.map((cab) => (
                  <li key={cab.nama} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <span className="font-bold text-slate-900">{cab.nama}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0C4A42]">
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{cab.telp}</span>
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-600">{cab.lokasi}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-7 lg:col-span-7">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#072E29]">
              <MessageSquare className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
              <span>Kirim Pesan Langsung</span>
            </h2>
            <p className="mt-1 mb-6 text-sm text-slate-600">
              Pesan Anda akan diteruskan langsung ke dashboard pengurus BMT Amanah Ummah.
            </p>
            <KontakForm />
          </div>
        </div>
      </div>
    </div>
  );
}
