import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk Pengurus",
  description: "Halaman masuk dashboard pengurus staf BMT Amanah Ummah.",
};

export default function MasukLayout({ children }: { children: React.ReactNode }) {
  return children;
}
