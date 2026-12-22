import {
  ArrowRight,
  Building2,
  Calendar,
  Camera,
  Clock,
  Layers,
  MapPin,
  Newspaper,
  PhoneCall,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import {
  formatTanggalIndonesia,
  getAgenda,
  getBerita,
  getLayanan,
  getProfil,
  isPngBannerUrl,
  normalizeMediaUrl,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Beranda | BMT Amanah Ummah",
  description:
    "Beranda BMT Amanah Ummah (BMT AUM): layanan simpanan dan pembiayaan syariah, berita terbaru, dan agenda kegiatan.",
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

export default async function HomePage() {
  const [profilRes, layananRes, beritaRes, agendaRes] = await Promise.all([
    getProfil(),
    getLayanan(),
    getBerita(1, ""),
    getAgenda("akan-datang"),
  ]);

  const profil = profilRes.data;
  const layananList = (layananRes.data || []).slice(0, 3);
  const beritaList = (beritaRes.data?.results || []).slice(0, 3);
  const agendaList = (agendaRes.data || []).slice(0, 3);

  const heroImage = normalizeMediaUrl(profil?.gambar_utama);
  const [beritaUtama, ...beritaSamping] = beritaList;

  const stats = [
    {
      label: profil?.angka_1_label || "Tahun Berdiri",
      nilai: profil?.angka_1_nilai || "1999",
    },
    {
      label: profil?.angka_2_label || "Jaringan Kantor",
      nilai: profil?.angka_2_nilai || "8 Kantor",
    },
    {
      label: profil?.angka_3_label || "Produk Simpanan & Pembiayaan",
      nilai: profil?.angka_3_nilai || "13 Produk",
    },
  ];

  return (
    <div>
      {/* Light Editorial Asymmetric Hero — Distinct Modern Syariah BMT */}
      <section className="border-b border-stone-200 bg-gradient-to-b from-white via-[#F9FAF8] to-[#F1F5F2]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-teal-900/15 bg-teal-50 px-3.5 py-1 text-xs font-bold text-[#0C4A42]">
              <span className="h-2 w-2 rounded-full bg-amber-600" aria-hidden="true" />
              <span>{profil?.jenis_display || "AUM Ekonomi"}</span>
              <span aria-hidden="true">·</span>
              <span>Tamwil &amp; Maal Syariah</span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#072E29] sm:text-4xl lg:text-5xl">
              {profil?.nama || "BMT Amanah Ummah"}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg">
              {profil?.tagline ||
                "Menjadi Mitra Bisnis yang Profesional, Berintegritas & Bermanfaat bagi Ummat."}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/layanan"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0C4A42] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#072E29]"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Lihat Layanan Syariah</span>
              </Link>
              <Link
                href="/kontak"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-[#0C4A42] hover:text-[#0C4A42]"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>Hubungi Kantor Layanan</span>
              </Link>
            </div>

            {/* Tiga Angka Penting terintegrasi di Hero */}
            <div className="mt-8">
              {profilRes.error ? (
                <ErrorAlert message={profilRes.error} />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {stats.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
                    >
                      <p className="text-2xl font-extrabold tracking-tight text-[#0C4A42]">
                        {item.nilai}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-slate-600">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-2.5 shadow-xl shadow-teal-950/5">
              <div className="aspect-[3/2] w-full overflow-hidden rounded-2xl bg-stone-100">
                {heroImage ? (
                  <img
                    src={heroImage}
                    alt={profil?.nama || "Kantor Layanan BMT Amanah Ummah"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-teal-50 p-6 text-center text-[#072E29]">
                    <p className="text-lg font-bold">BMT Amanah Ummah</p>
                  </div>
                )}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                  <Building2 className="h-3.5 w-3.5 text-[#0C4A42]" aria-hidden="true" />
                  <span>Kantor Layanan KSPPS BMT Amanah Ummah</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                  <Camera className="h-3 w-3" aria-hidden="true" />
                  <span>Sumber foto: bmtaum.co.id</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Layanan / Program Unggulan — Numbered Fintech Product Cards */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Produk &amp; Program
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Layanan Syariah Unggulan
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Solusi simpanan, pembiayaan produktif bebas riba, dan program sosial Baitul Maal.
            </p>
          </div>
          <Link
            href="/layanan"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0C4A42] hover:underline"
          >
            <span>Semua Layanan</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7">
          {layananRes.error ? (
            <ErrorAlert message={layananRes.error} />
          ) : layananList.length === 0 ? (
            <EmptyState message="Data layanan belum tersedia." />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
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
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="inline-flex w-fit items-center rounded-md bg-teal-50 px-2.5 py-0.5 text-xs font-extrabold text-[#0C4A42]">
                        Layanan {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-slate-900 group-hover:text-[#0C4A42]">
                        {item.nama}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {item.ringkasan}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-[#0C4A42]">
                        <span>Pelajari detail</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3 Berita Terbaru — Editorial Split Layout (1 Utama + 2 Samping) */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Kabar &amp; Publikasi
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Berita Terbaru
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Dokumentasi kegiatan, apresiasi anggota, dan pengumuman resmi BMT Amanah Ummah.
            </p>
          </div>
          <Link
            href="/berita"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0C4A42] hover:underline"
          >
            <span>Indeks Berita</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7">
          {beritaRes.error ? (
            <ErrorAlert message={beritaRes.error} />
          ) : beritaList.length === 0 ? (
            <EmptyState message="Belum ada berita yang diterbitkan." />
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              {beritaUtama && (
                <Link
                  href={`/berita/${beritaUtama.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-teal-700/40 hover:shadow-md lg:col-span-7"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    {normalizeMediaUrl(beritaUtama.gambar_sampul) ? (
                      <img
                        src={normalizeMediaUrl(beritaUtama.gambar_sampul)!}
                        alt={beritaUtama.judul}
                        className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-teal-50 p-6 text-sm font-bold text-[#0C4A42]">
                        BMT Amanah Ummah
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-amber-700">
                      <span className="inline-flex items-center gap-1">
                        <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>BERITA UTAMA</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <time className="inline-flex items-center gap-1 text-slate-600">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{formatTanggalIndonesia(beritaUtama.tanggal_terbit)}</span>
                      </time>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold leading-snug text-slate-900 group-hover:text-[#0C4A42] sm:text-2xl">
                      {beritaUtama.judul}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {beritaUtama.ringkasan}
                    </p>
                  </div>
                </Link>
              )}

              <div className="flex flex-col gap-5 lg:col-span-5">
                {beritaSamping.map((item) => {
                  const thumb = normalizeMediaUrl(item.gambar_sampul);
                  return (
                    <Link
                      key={item.id}
                      href={`/berita/${item.slug}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-teal-700/40 hover:shadow-md sm:flex-row lg:flex-1"
                    >
                      <div className="aspect-[16/10] w-full shrink-0 overflow-hidden bg-stone-100 sm:aspect-auto sm:w-40">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.judul}
                            className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full min-h-28 items-center justify-center bg-teal-50 p-3 text-center text-xs font-bold text-[#0C4A42]">
                            BMT AUM
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-center p-4">
                        <time className="text-xs font-semibold text-amber-700">
                          {formatTanggalIndonesia(item.tanggal_terbit)}
                        </time>
                        <h3 className="mt-1 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-[#0C4A42]">
                          {item.judul}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                          {item.ringkasan}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3 Agenda Mendatang — Calendar-Block Timeline Layout */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-700">
              Jadwal Kegiatan
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Agenda Mendatang
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Agenda mendatang dan arsip kegiatan sosial maupun persyarikatan BMT Amanah Ummah.
            </p>
          </div>
          <Link
            href="/agenda"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0C4A42] hover:underline"
          >
            <span>Lihat Semua Agenda</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7">
          {agendaRes.error ? (
            <ErrorAlert message={agendaRes.error} />
          ) : agendaList.length === 0 ? (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-base font-bold text-slate-900">
                  Belum ada agenda mendatang yang diumumkan secara publik.
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Anda dapat melihat riwayat kegiatan yang telah terlaksana pada halaman Agenda.
                </p>
              </div>
              <Link
                href="/agenda"
                className="group inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-100 px-4 py-2.5 text-sm font-bold text-[#0C4A42] hover:bg-stone-200"
              >
                <span>Lihat Arsip Agenda</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {agendaList.map((item) => {
                const { day, monthYear } = getDayMonth(item.waktu_mulai);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="flex w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-[#0C4A42] px-3 py-2.5 text-center text-white">
                      <span className="text-2xl font-extrabold leading-none">{day}</span>
                      <span className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                        {monthYear}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold text-slate-900">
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
                        <p className="mt-1.5 text-sm text-slate-600">{item.keterangan}</p>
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
  );
}
