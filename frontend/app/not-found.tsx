import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-900">
        HTTP 404
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-[#072E29]">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 text-base text-slate-700">
        Maaf, halaman atau konten yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-[#0C4A42] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#072E29]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
