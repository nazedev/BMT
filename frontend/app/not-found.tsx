import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
        404
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 text-base text-slate-600">
        Maaf, halaman atau konten yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
