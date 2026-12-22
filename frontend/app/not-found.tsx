import { FileQuestion, Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
        <FileQuestion className="h-7 w-7" aria-hidden="true" />
      </div>
      <span className="mt-4 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-900">
        HTTP 404
      </span>
      <h1 className="mt-3 text-3xl font-extrabold text-[#072E29]">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 text-base text-slate-700">
        Maaf, halaman atau konten yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0C4A42] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#072E29]"
      >
        <Home className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Beranda</span>
      </Link>
    </div>
  );
}
