"use client";

import { MapPin, Menu, Phone, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/layanan", label: "Layanan" },
  { href: "/berita", label: "Berita" },
  { href: "/agenda", label: "Agenda" },
  { href: "/kontak", label: "Kontak" },
];

export default function Navbar({
  namaSingkat,
  telepon,
}: {
  namaSingkat: string;
  telepon?: string;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur-md">
      {/* Top Muhammadiyah & BMT Utility Strip */}
      <div className="bg-[#072E29] text-stone-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-block h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
            <span>KSPPS BMT Amanah Ummah · Amal Usaha Ekonomi Syariah Sejak 1999</span>
          </div>
          <div className="hidden items-center gap-4 text-teal-100 sm:flex">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>Kartasura, Sukoharjo</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-white">
              <Phone className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>{telepon || "(0271) 744063"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3 transition hover:opacity-90"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-teal-900/15 bg-teal-50/70 p-1.5">
            <img
              src="/images/muhammadiyah_logo.svg"
              alt="Logo Muhammadiyah"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <span className="block truncate text-base font-extrabold tracking-tight text-[#072E29] sm:text-lg">
              {namaSingkat || "BMT AUM"}
            </span>
            <span className="block truncate text-xs font-medium text-slate-600">
              BMT Amanah Ummah · Syariah
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#0C4A42] text-white shadow-sm"
                    : "text-slate-700 hover:bg-stone-100 hover:text-[#072E29]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/kelola"
            className={`ml-2 inline-flex items-center gap-1.5 rounded-full border-2 border-[#0C4A42] px-4 py-1.5 text-sm font-bold transition ${
              pathname === "/kelola" || pathname === "/masuk"
                ? "bg-[#0C4A42] text-white"
                : "text-[#0C4A42] hover:bg-[#0C4A42] hover:text-white"
            }`}
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Portal Pengurus</span>
          </Link>
        </nav>

        {/* Mobile/Tablet Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Buka atau tutup menu navigasi"
          aria-expanded={menuOpen}
          className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white p-2.5 text-slate-800 hover:bg-stone-100 lg:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile/Tablet Drawer */}
      {menuOpen && (
        <nav
          aria-label="Navigasi mobile"
          className="border-t border-stone-200 bg-white px-4 py-4 shadow-lg lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#0C4A42] text-white"
                      : "text-slate-800 hover:bg-stone-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="my-1 border-t border-stone-200" />
            <Link
              href="/kelola"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-amber-800"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Portal Pengurus (/kelola)</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
