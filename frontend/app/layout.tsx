import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getProfil, getTautan } from "@/lib/api";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BMT Amanah Ummah (BMT AUM)",
    template: "%s | BMT Amanah Ummah",
  },
  description:
    "Website informasi BMT Amanah Ummah (BMT AUM) - Lembaga Keuangan Mikro Syariah di Sukoharjo dan Solo Raya.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profilRes, tautanRes] = await Promise.all([getProfil(), getTautan()]);
  const profil = profilRes.data;
  const tautan = tautanRes.data || [];

  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased">
        <Navbar namaSingkat={profil?.nama_singkat || "BMT AUM"} />
        <main className="flex-1">{children}</main>
        <Footer profil={profil} tautan={tautan} />
      </body>
    </html>
  );
}
