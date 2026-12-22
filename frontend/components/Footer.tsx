import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { Profil, TautanTerkait } from "@/lib/types";

export default function Footer({
  profil,
  tautan,
}: {
  profil: Profil | null;
  tautan: TautanTerkait[];
}) {
  return (
    <footer className="mt-20 border-t-4 border-amber-600 bg-[#072E29] text-stone-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
              <img
                src="/images/muhammadiyah_logo.svg"
                alt="Logo Muhammadiyah"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">
                {profil?.nama || "BMT Amanah Ummah"}
              </h3>
              <p className="text-xs font-medium text-amber-300">
                {profil?.organisasi_induk || "Lingkungan Universitas Muhammadiyah Surakarta (UMS) · Kab. Sukoharjo"}
              </p>
            </div>
          </div>

          <p className="mt-4 flex max-w-md items-start gap-2 text-sm leading-relaxed text-stone-200">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>
              {profil?.alamat ||
                "Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah 57169"}
            </span>
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-stone-200">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <strong className="text-white">Telp:</strong> {profil?.telepon || "(0271) 744063"}
            </span>
            <span className="inline-flex items-center gap-1.5 break-all">
              <Mail className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <strong className="text-white">Email:</strong> {profil?.email || "recruitment@bmtaum.co.id"}
            </span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-amber-300">
            Menu Utama
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-200">
            <li>
              <Link href="/profil" className="transition hover:text-white hover:underline">
                Profil &amp; Pengurus
              </Link>
            </li>
            <li>
              <Link href="/layanan" className="transition hover:text-white hover:underline">
                Layanan &amp; Produk Syariah
              </Link>
            </li>
            <li>
              <Link href="/berita" className="transition hover:text-white hover:underline">
                Berita &amp; Kabar Terkini
              </Link>
            </li>
            <li>
              <Link href="/agenda" className="transition hover:text-white hover:underline">
                Agenda Kegiatan
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="transition hover:text-white hover:underline">
                Hubungi Kami
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-amber-300">
            Tautan Terkait
          </h4>
          {tautan.length > 0 ? (
            <ul className="mt-4 space-y-2.5 text-sm text-stone-200">
              {tautan.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-1.5 transition hover:text-white hover:underline"
                  >
                    <ArrowUpRight
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                    <span>{item.nama}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-stone-300">Tautan terkait belum tersedia.</p>
          )}
        </div>
      </div>

      <div className="border-t border-teal-800/70 bg-[#05211D]">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-5 text-xs leading-relaxed text-stone-200 sm:px-6">
          <p className="font-semibold text-white">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
            bukan website resmi BMT Amanah Ummah.
          </p>
          <p className="text-stone-300">
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
            lisensi CC BY-SA 4.0. Foto gedung, bagan struktur 2026–2030, promo layanan, dan materi
            informasi bersumber dari situs resmi{" "}
            <a
              href="https://bmtaum.co.id"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-300 underline hover:text-amber-200"
            >
              bmtaum.co.id
            </a>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
