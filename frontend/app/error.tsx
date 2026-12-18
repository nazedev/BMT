"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="rounded-full bg-red-100 px-3.5 py-1 text-xs font-extrabold text-red-900">
        Terjadi Kesalahan
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-[#072E29]">
        Halaman Gagal Dimuat
      </h1>
      <p className="mt-2 text-base text-slate-700">
        Maaf, terjadi gangguan sementara saat memuat halaman ini. Silakan coba muat ulang.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-xl bg-[#0C4A42] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#072E29]"
        >
          Coba Lagi
        </button>
        <Link
          href="/"
          className="rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 hover:bg-stone-100"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
