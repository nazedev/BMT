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
    <footer className="mt-16 border-t border-emerald-950/10 bg-emerald-950 text-emerald-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/images/muhammadiyah_logo.svg"
              alt="Logo Muhammadiyah"
              className="h-10 w-10 rounded bg-white p-1 object-contain"
            />
            <div>
              <h3 className="text-base font-bold text-white">
                {profil?.nama || "BMT Amanah Ummah"}
              </h3>
              <p className="text-xs text-emerald-200">
                {profil?.organisasi_induk || "AUM Ekonomi Muhammadiyah"}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-emerald-100/85">
            {profil?.alamat ||
              "Jl. Slamet Riyadi No. 292, Gumpang, Kec. Kartasura, Kab. Sukoharjo, Jawa Tengah"}
          </p>
          <p className="mt-2 text-sm text-emerald-100/85">
            Telp: {profil?.telepon || "(0271) 744063"} · Email:{" "}
            {profil?.email || "recruitment@bmtaum.co.id"}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-emerald-200">
            Navigasi Cepat
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-emerald-100/85">
            <li>
              <Link href="/profil" className="hover:text-white hover:underline">
                Profil &amp; Pengurus
              </Link>
            </li>
            <li>
              <Link href="/layanan" className="hover:text-white hover:underline">
                Layanan &amp; Produk Syariah
              </Link>
            </li>
            <li>
              <Link href="/berita" className="hover:text-white hover:underline">
                Berita &amp; Kabar Terkini
              </Link>
            </li>
            <li>
              <Link href="/agenda" className="hover:text-white hover:underline">
                Agenda Kegiatan
              </Link>
            </li>
            <li>
              <Link href="/kontak" className="hover:text-white hover:underline">
                Hubungi Kami
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wider text-emerald-200">
            Tautan Terkait
          </h4>
          {tautan.length > 0 ? (
            <ul className="mt-3 space-y-2 text-sm text-emerald-100/85">
              {tautan.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white hover:underline"
                  >
                    {item.nama} ↗
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-emerald-200/75">
              Tautan terkait belum tersedia.
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-emerald-900 bg-emerald-950/90">
        <div className="mx-auto max-w-6xl space-y-1.5 px-4 py-5 text-xs leading-relaxed text-emerald-200/85 sm:px-6">
          <p className="font-medium text-emerald-100">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
            bukan website resmi BMT Amanah Ummah.
          </p>
          <p>
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
            lisensi CC BY-SA 4.0. Foto dan materi informasi bersumber dari situs resmi bmtaum.co.id.
          </p>
        </div>
      </div>
    </footer>
  );
}
