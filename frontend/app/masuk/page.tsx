"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { getPublicApiUrl } from "@/lib/api";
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

      // Verifikasi apakah akun berstatus staf (is_staff=True)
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
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Dashboard Pengurus
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">Masuk ke Panel Kelola</h1>
        <p className="mt-2 text-sm text-slate-600">
          Gunakan akun pengurus (staf) untuk mengelola berita dan pesan masuk.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-semibold text-slate-800">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-slate-800">
              Kata Sandi
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Memverifikasi..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
