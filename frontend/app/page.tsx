import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, ErrorAlert } from "@/components/StatusMessage";
import {
  formatTanggalIndonesia,
  getAgenda,
  getBerita,
  getLayanan,
  getProfil,
  normalizeMediaUrl,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Beranda | BMT Amanah Ummah",
  description:
    "Beranda BMT Amanah Ummah (BMT AUM): layanan simpanan dan pembiayaan syariah, berita terbaru, dan agenda kegiatan.",
};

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

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-block rounded-full bg-emerald-700/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-100">
              {profil?.jenis_display || "AUM Ekonomi"} · {profil?.organisasi_induk || "PCM Kartasura"}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {profil?.nama || "BMT Amanah Ummah"}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-emerald-100 sm:text-lg">
              {profil?.tagline ||
                "Lembaga Keuangan Mikro Syariah yang Sehat, Amanah, dan Berpihak pada Ekonomi Umat."}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/layanan"
                className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300"
              >
                Jelajahi Layanan
              </Link>
              <Link
                href="/kontak"
                className="rounded-xl border border-emerald-300/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Hubungi Kami
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-emerald-900/40 shadow-2xl">
            {heroImage ? (
              <img
                src={heroImage}
                alt={profil?.nama || "BMT Amanah Ummah"}
                className="h-64 w-full object-cover sm:h-80"
              />
            ) : (
              <div className="flex h-64 items-center justify-center p-8 text-center text-emerald-200 sm:h-80">
                <div>
                  <p className="text-lg font-bold">BMT Amanah Ummah</p>
                  <p className="mt-1 text-sm text-emerald-200/80">
                    Melayani Sejak 1999 di Wilayah Solo Raya
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tiga Angka Penting */}
      <section className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        {profilRes.error ? (
          <ErrorAlert message={profilRes.error} />
        ) : (
          <div className="grid gap-4 rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-lg sm:grid-cols-3">
            {[
              { label: profil?.angka_1_label || "Tahun Berdiri", nilai: profil?.angka_1_nilai || "1999" },
              { label: profil?.angka_2_label || "Jaringan Kantor", nilai: profil?.angka_2_nilai || "8 Kantor" },
              { label: profil?.angka_3_label || "Produk Simpanan & Pembiayaan", nilai: profil?.angka_3_nilai || "13 Produk" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-emerald-50/70 p-4 text-center">
                <p className="text-2xl font-extrabold text-emerald-900 sm:text-3xl">
                  {item.nilai}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-600">{item.label}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3 Layanan / Program */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Layanan &amp; Program Unggulan</h2>
            <p className="mt-1 text-sm text-slate-600">
              Produk simpanan, pembiayaan syariah, dan layanan Baitul Maal untuk masyarakat.
            </p>
          </div>
          <Link
            href="/layanan"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Semua Layanan →
          </Link>
        </div>

        <div className="mt-6">
          {layananRes.error ? (
            <ErrorAlert message={layananRes.error} />
          ) : layananList.length === 0 ? (
            <EmptyState message="Data layanan belum tersedia." />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {layananList.map((item) => {
                const imgUrl = normalizeMediaUrl(item.gambar);
                return (
                  <Link
                    key={item.id}
                    href={`/layanan/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="h-44 w-full overflow-hidden bg-emerald-50">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.nama}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-semibold text-emerald-800">
                          {item.nama}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-800">
                        {item.nama}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
                      <span className="mt-auto pt-4 text-sm font-semibold text-emerald-700">
                        Selengkapnya →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3 Berita Terbaru */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Berita &amp; Informasi Terbaru</h2>
            <p className="mt-1 text-sm text-slate-600">
              Kabar kegiatan, testimoni anggota, dan pengumuman resmi BMT Amanah Ummah.
            </p>
          </div>
          <Link
            href="/berita"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Semua Berita →
          </Link>
        </div>

        <div className="mt-6">
          {beritaRes.error ? (
            <ErrorAlert message={beritaRes.error} />
          ) : beritaList.length === 0 ? (
            <EmptyState message="Belum ada berita yang diterbitkan." />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {beritaList.map((item) => {
                const imgUrl = normalizeMediaUrl(item.gambar_sampul);
                return (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="h-44 w-full overflow-hidden bg-slate-100">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={item.judul}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-emerald-50 px-4 text-center text-xs font-medium text-emerald-800">
                          BMT Amanah Ummah
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <time className="text-xs font-medium text-emerald-700">
                        {formatTanggalIndonesia(item.tanggal_terbit)}
                      </time>
                      <h3 className="mt-1.5 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-emerald-800">
                        {item.judul}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3 Agenda Mendatang */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Agenda Mendatang</h2>
            <p className="mt-1 text-sm text-slate-600">
              Jadwal kegiatan dan pertemuan terdekat di lingkungan BMT Amanah Ummah.
            </p>
          </div>
          <Link
            href="/agenda"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Lihat Semua Agenda →
          </Link>
        </div>

        <div className="mt-6">
          {agendaRes.error ? (
            <ErrorAlert message={agendaRes.error} />
          ) : agendaList.length === 0 ? (
            <EmptyState message="Belum ada agenda mendatang dalam waktu dekat." />
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {agendaList.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    {formatTanggalIndonesia(item.waktu_mulai, true)} WIB
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-900">
                    {item.nama_kegiatan}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium text-slate-500">
                    Lokasi: {item.tempat}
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
    </div>
  );
}
