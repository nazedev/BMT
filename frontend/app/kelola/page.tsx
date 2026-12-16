"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { formatTanggalIndonesia, normalizeMediaUrl } from "@/lib/api";
import { authFetch, clearTokens, getAccessToken } from "@/lib/auth";
import type { Berita, PesanMasuk } from "@/lib/types";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB (aman di bawah batas 4.5 MB Vercel)

export default function KelolaPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<PesanMasuk[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Form Berita state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [statusTerbit, setStatusTerbit] = useState<"draf" | "terbit">("terbit");
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [savingBerita, setSavingBerita] = useState(false);

  const loadDashboardData = useCallback(async () => {
    try {
      const [beritaRes, pesanRes] = await Promise.all([
        authFetch("/api/kelola/berita/"),
        authFetch("/api/kelola/pesan/"),
      ]);

      if (beritaRes.status === 401 || pesanRes.status === 401) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      if (beritaRes.status === 403 || pesanRes.status === 403) {
        setErrorMsg("Akun Anda tidak memiliki hak akses staf.");
        return;
      }

      if (!beritaRes.ok || !pesanRes.ok) {
        setErrorMsg("Gagal memuat data dashboard dari API.");
        return;
      }

      const beritaData = (await beritaRes.json()) as Berita[];
      const pesanData = (await pesanRes.json()) as PesanMasuk[];
      setErrorMsg(null);
      setBeritaList(beritaData);
      setPesanList(pesanData);
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat menghubungi API.");
    } finally {
      setCheckingAuth(false);
      setLoadingData(false);
    }
  }, [router]);

  useEffect(() => {
    document.title = "Kelola Konten | BMT Amanah Ummah";
    const token = getAccessToken();
    if (!token) {
      router.replace("/masuk");
      return;
    }
    let active = true;
    (async () => {
      await Promise.resolve();
      if (active) {
        await loadDashboardData();
      }
    })();
    return () => {
      active = false;
    };
  }, [router, loadDashboardData]);

  function resetForm() {
    setEditingId(null);
    setJudul("");
    setRingkasan("");
    setIsi("");
    setStatusTerbit("terbit");
    setGambarFile(null);
    setFileInputKey((k) => k + 1);
  }

  function startEdit(item: Berita) {
    setEditingId(item.id);
    setJudul(item.judul);
    setRingkasan(item.ringkasan);
    setIsi(item.isi);
    setStatusTerbit(item.status_terbit);
    setGambarFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveBerita(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);

    if (gambarFile && gambarFile.size > MAX_IMAGE_BYTES) {
      setErrorMsg("Ukuran gambar maksimal 4 MB.");
      return;
    }

    setSavingBerita(true);
    try {
      const formData = new FormData();
      formData.append("judul", judul);
      formData.append("ringkasan", ringkasan);
      formData.append("isi", isi);
      formData.append("status_terbit", statusTerbit);
      if (gambarFile) {
        formData.append("gambar_sampul", gambarFile);
      }

      const url = editingId ? `/api/kelola/berita/${editingId}/` : "/api/kelola/berita/";
      const method = editingId ? "PATCH" : "POST";

      const res = await authFetch(url, {
        method,
        body: formData,
      });

      if (res.status === 401) {
        clearTokens();
        router.replace("/masuk");
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (errData?.detail) {
          setErrorMsg(String(errData.detail));
        } else if (errData && typeof errData === "object" && Object.keys(errData).length > 0) {
          const details = Object.entries(errData)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
            .join(" | ");
          setErrorMsg(`Validasi gagal — ${details}`);
        } else {
          setErrorMsg("Gagal menyimpan berita. Periksa kembali isian formulir.");
        }
        return;
      }

      setStatusMsg(editingId ? "Berita berhasil diperbarui." : "Berita baru berhasil ditambahkan.");
      resetForm();
      await loadDashboardData();
    } catch {
      setErrorMsg("Gagal terhubung ke server saat menyimpan berita.");
    } finally {
      setSavingBerita(false);
    }
  }

  async function handleDeleteBerita(id: number, title: string) {
    if (!window.confirm(`Hapus berita "${title}"?`)) return;
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await authFetch(`/api/kelola/berita/${id}/`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      if (!res.ok) {
        setErrorMsg("Gagal menghapus berita.");
        return;
      }
      setStatusMsg("Berita berhasil dihapus.");
      await loadDashboardData();
    } catch {
      setErrorMsg("Gagal terhubung ke server saat menghapus berita.");
    }
  }

  async function handleTandaiDibaca(id: number, currentStatus: boolean) {
    setErrorMsg(null);
    try {
      const res = await authFetch(`/api/kelola/pesan/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sudah_dibaca: !currentStatus }),
      });
      if (res.status === 401) {
        clearTokens();
        router.replace("/masuk");
        return;
      }
      if (!res.ok) {
        setErrorMsg("Gagal memperbarui status pesan.");
        return;
      }
      await loadDashboardData();
    } catch {
      setErrorMsg("Gagal terhubung ke server saat memperbarui pesan.");
    }
  }

  function handleLogout() {
    clearTokens();
    router.push("/masuk");
  }

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-600 sm:px-6">
        Memeriksa sesi login...
      </div>
    );
  }

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Dashboard Pengurus
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Kelola Berita &amp; Pesan Masuk
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
        >
          Keluar
        </button>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {errorMsg}
        </div>
      )}

      {/* Form Tambah / Ubah Berita */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {editingId ? "Ubah Berita" : "Tambah Berita Baru"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm font-semibold text-slate-600 hover:underline"
            >
              Batal Ubah
            </button>
          )}
        </div>

        <form onSubmit={handleSaveBerita} className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="judul" className="block text-sm font-semibold text-slate-800">
              Judul Berita
            </label>
            <input
              id="judul"
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="ringkasan" className="block text-sm font-semibold text-slate-800">
              Ringkasan Singkat
            </label>
            <input
              id="ringkasan"
              type="text"
              value={ringkasan}
              onChange={(e) => setRingkasan(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="isi" className="block text-sm font-semibold text-slate-800">
              Isi Berita Lengkap
            </label>
            <textarea
              id="isi"
              rows={5}
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="status_terbit" className="block text-sm font-semibold text-slate-800">
              Status Terbit
            </label>
            <select
              id="status_terbit"
              value={statusTerbit}
              onChange={(e) => setStatusTerbit(e.target.value as "draf" | "terbit")}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
            >
              <option value="terbit">Terbit (Publik)</option>
              <option value="draf">Draf (Internal)</option>
            </select>
          </div>

          <div>
            <label htmlFor="gambar_sampul" className="block text-sm font-semibold text-slate-800">
              Gambar Sampul (Opsional, maks 4 MB)
            </label>
            <input
              key={fileInputKey}
              id="gambar_sampul"
              type="file"
              accept="image/*"
              onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
              className="mt-1.5 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={savingBerita}
              className="rounded-xl bg-emerald-700 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {savingBerita ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Berita"}
            </button>
          </div>
        </form>
      </section>

      {/* Tabel Berita */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Daftar Berita ({beritaList.length})
        </h2>
        {loadingData ? (
          <p className="mt-4 text-sm text-slate-500">Memuat daftar berita...</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Sampul</th>
                  <th className="py-3 pr-4">Judul</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Tanggal Terbit</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {beritaList.map((item) => {
                  const thumb = normalizeMediaUrl(item.gambar_sampul);
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-4">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.judul}
                            className="h-12 w-16 rounded object-cover"
                          />
                        ) : (
                          <span className="text-xs text-slate-400">Tanpa foto</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{item.judul}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.status_terbit === "terbit"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {item.status_terbit === "terbit" ? "Terbit" : "Draf"}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {formatTanggalIndonesia(item.tanggal_terbit)}
                      </td>
                      <td className="py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBerita(item.id, item.judul)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Daftar Pesan Masuk */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Pesan Masuk ({pesanList.length})
          </h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            {unreadCount} Belum Dibaca
          </span>
        </div>

        {loadingData ? (
          <p className="mt-4 text-sm text-slate-500">Memuat pesan masuk...</p>
        ) : pesanList.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Belum ada pesan masuk.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {pesanList.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 ${
                  msg.sudah_dibaca
                    ? "border-slate-200 bg-slate-50/70"
                    : "border-emerald-300 bg-emerald-50/50"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          msg.sudah_dibaca
                            ? "bg-slate-200 text-slate-700"
                            : "bg-emerald-700 text-white"
                        }`}
                      >
                        {msg.sudah_dibaca ? "Sudah Dibaca" : "Belum Dibaca"}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{msg.subjek}</h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Dari: <strong>{msg.nama}</strong> ({msg.email}) ·{" "}
                      {formatTanggalIndonesia(msg.waktu_kirim, true)} WIB
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTandaiDibaca(msg.id, msg.sudah_dibaca)}
                    className="rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    {msg.sudah_dibaca ? "Tandai Belum Dibaca" : "Tandai Sudah Dibaca"}
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{msg.pesan}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
