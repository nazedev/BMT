"use client";

import { useState, type FormEvent } from "react";
import { getPublicApiUrl } from "@/lib/api";

type FieldErrors = Record<string, string[] | string>;

export default function KontakForm() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const getFieldError = (field: string): string | null => {
    const val = errors[field];
    if (!val) return null;
    return Array.isArray(val) ? val.join(" ") : String(val);
  };

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setGeneralError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`${getPublicApiUrl()}/api/pesan/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, email, subjek, pesan }),
      });

      if (res.status === 201) {
        setNama("");
        setEmail("");
        setSubjek("");
        setPesan("");
        setSuccessMsg("Terima kasih, pesan Anda telah terkirim dan akan segera kami tindak lanjuti.");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 400 && data && typeof data === "object") {
        setErrors(data as FieldErrors);
      } else if (res.status === 429) {
        setGeneralError("Terlalu banyak percobaan pengiriman pesan. Silakan coba lagi nanti.");
      } else {
        setGeneralError(data?.detail || "Gagal mengirim pesan. Silakan periksa kembali isian Anda.");
      }
    } catch {
      setGeneralError("Tidak dapat terhubung ke server API. Coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          {successMsg}
        </div>
      )}

      {generalError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {generalError}
        </div>
      )}

      <div>
        <label htmlFor="nama" className="block text-sm font-semibold text-slate-800">
          Nama Lengkap
        </label>
        <input
          id="nama"
          type="text"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Masukkan nama Anda"
          required
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        {getFieldError("nama") && (
          <p className="mt-1 text-xs font-medium text-red-600">{getFieldError("nama")}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-slate-800">
          Alamat Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          required
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        {getFieldError("email") && (
          <p className="mt-1 text-xs font-medium text-red-600">{getFieldError("email")}</p>
        )}
      </div>

      <div>
        <label htmlFor="subjek" className="block text-sm font-semibold text-slate-800">
          Subjek
        </label>
        <input
          id="subjek"
          type="text"
          value={subjek}
          onChange={(e) => setSubjek(e.target.value)}
          placeholder="Contoh: Informasi Simpanan / Pembiayaan"
          required
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        {getFieldError("subjek") && (
          <p className="mt-1 text-xs font-medium text-red-600">{getFieldError("subjek")}</p>
        )}
      </div>

      <div>
        <label htmlFor="pesan" className="block text-sm font-semibold text-slate-800">
          Pesan (minimal 20 karakter)
        </label>
        <textarea
          id="pesan"
          rows={5}
          value={pesan}
          onChange={(e) => setPesan(e.target.value)}
          placeholder="Tuliskan pertanyaan atau pesan Anda secara lengkap..."
          required
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        {getFieldError("pesan") && (
          <p className="mt-1 text-xs font-medium text-red-600">{getFieldError("pesan")}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-60"
      >
        {submitting ? "Mengirim Pesan..." : "Kirim Pesan"}
      </button>
    </form>
  );
}
