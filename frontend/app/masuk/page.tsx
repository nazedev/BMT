"use client";

import { AlertCircle, Lock, LogIn, ShieldCheck, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { getPublicApiUrl } from "@/lib/utils";
import { clearTokens, getAccessToken, saveTokens } from "@/lib/auth";

export default function MasukPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Masuk Pengurus | BMT Amanah Ummah";
    if (getAccessToken()) {
      router.replace("/kelola");
    }
  }, [router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${getPublicApiUrl()}/api/auth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.access) {
        setError(
          data?.detail ||
            "Username atau kata sandi salah. Pastikan Anda menggunakan akun pengurus staf."
        );
        return;
      }

      const meRes = await fetch(`${getPublicApiUrl()}/api/auth/me/`, {
        headers: { Authorization: `Bearer ${data.access}` },
      });
      const meData = await meRes.json().catch(() => ({}));
      if (!meRes.ok || !meData.is_staff) {
        clearTokens();
        setError("Akun ini tidak memiliki hak akses pengurus staf (is_staff).");
        return;
      }

      saveTokens(data.access, data.refresh);
      router.push("/kelola");
    } catch {
      setError("Tidak dapat terhubung ke server API untuk autentikasi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6 sm:py-20">
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="bg-[#072E29] px-6 py-6 text-white sm:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Portal Pengurus Staf</span>
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
            Masuk ke Panel Kelola
          </h1>
          <p className="mt-1.5 text-sm text-stone-200">
            Autentikasi JWT khusus pengurus staf BMT Amanah Ummah.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-medium text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-bold text-slate-900">
                Username
              </label>
              <div className="relative mt-1.5">
                <User
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username staf"
                  required
                  autoComplete="username"
                  className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0C4A42] focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-slate-900">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0C4A42] focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0C4A42] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#072E29] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? "Memverifikasi..." : "Masuk ke Dashboard"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
