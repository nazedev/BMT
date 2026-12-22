"use client";

import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { getPublicApiUrl } from "@/lib/utils";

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
        setSuccessMsg(
          "Terima kasih, pesan Anda telah terkirim dan akan segera kami tindak lanjuti."
        );
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 400 && data && typeof data === "object") {
        setErrors(data as FieldErrors);
      } else if (res.status === 429) {
        setGeneralError("Terlalu banyak percobaan pengiriman pesan. Silakan coba lagi nanti.");
      } else {
        setGeneralError(
          data?.detail || "Gagal mengirim pesan. Silakan periksa kembali isian Anda."
        );
      }
    } catch {
      setGeneralError("Tidak dapat terhubung ke server API. Coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0C4A42] focus:outline-none focus:ring-2 focus:ring-teal-700/20";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-teal-300 bg-teal-50 p-4 text-sm font-semibold text-[#072E29]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0C4A42]" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {generalError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
          <span>{generalError}</span>
        </div>
      )}

      <div>
        <label htmlFor="nama" className="block text-sm font-bold text-slate-900">
          Nama Lengkap
        </label>
        <input
          id="nama"
          type="text"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Masukkan nama lengkap Anda"
          maxLength={120}
          required
          className={inputClass}
        />
        {getFieldError("nama") && (
          <p className="mt-1 text-xs font-semibold text-red-700">{getFieldError("nama")}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-bold text-slate-900">
          Alamat Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          required
          className={inputClass}
        />
        {getFieldError("email") && (
          <p className="mt-1 text-xs font-semibold text-red-700">{getFieldError("email")}</p>
        )}
      </div>

      <div>
        <label htmlFor="subjek" className="block text-sm font-bold text-slate-900">
          Subjek
        </label>
        <input
          id="subjek"
          type="text"
          value={subjek}
          onChange={(e) => setSubjek(e.target.value)}
          placeholder="Contoh: Informasi Simpanan / Pembiayaan"
          maxLength={200}
          required
          className={inputClass}
        />
        {getFieldError("subjek") && (
          <p className="mt-1 text-xs font-semibold text-red-700">{getFieldError("subjek")}</p>
        )}
      </div>

      <div>
        <label htmlFor="pesan" className="block text-sm font-bold text-slate-900">
          Pesan (minimal 20 karakter)
        </label>
        <textarea
          id="pesan"
          rows={5}
          value={pesan}
          onChange={(e) => setPesan(e.target.value)}
          placeholder="Tuliskan pertanyaan atau pesan Anda secara lengkap..."
          required
          className={inputClass}
        />
        {getFieldError("pesan") && (
          <p className="mt-1 text-xs font-semibold text-red-700">{getFieldError("pesan")}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0C4A42] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#072E29] disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{submitting ? "Mengirim Pesan..." : "Kirim Pesan"}</span>
      </button>
    </form>
  );
}
