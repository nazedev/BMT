import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Kelola",
  description: "Dashboard pengelolaan berita dan pesan masuk untuk pengurus staf BMT Amanah Ummah.",
};

export default function KelolaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
