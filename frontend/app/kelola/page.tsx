"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileEdit,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MailCheck,
  MailOpen,
  Newspaper,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { formatTanggalIndonesia, normalizeMediaUrl } from "@/lib/utils";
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

  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [statusTerbit, setStatusTerbit] = useState<"draf" | "terbit">("terbit");
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [savingBerita, setSavingBerita] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingPesanId, setTogglingPesanId] = useState<number | null>(null);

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
    setFileInputKey((k) => k + 1);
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
        if (res.status === 413) {
          setErrorMsg("Ukuran berkas gambar terlalu besar untuk server (maksimal 4 MB).");
          return;
        }
        const errData = await res.json().catch(() => ({}));
        if (errData?.detail) {
          setErrorMsg(String(errData.detail));
        } else if (errData && typeof errData === "object" && Object.keys(errData).length > 0) {
          const details = Object.entries(errData)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
            .join(" | ");
          setErrorMsg(`Validasi gagal — ${details}`);
        } else {
          setErrorMsg(`Gagal menyimpan berita (HTTP ${res.status}). Periksa kembali isian formulir.`);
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
    if (deletingId !== null) return;
    if (!window.confirm(`Hapus berita "${title}"?`)) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setDeletingId(id);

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
        setErrorMsg(`Gagal menghapus berita (HTTP ${res.status}).`);
        return;
      }
      if (editingId === id) {
        resetForm();
      }
      setStatusMsg("Berita berhasil dihapus.");
      await loadDashboardData();
    } catch {
      setErrorMsg("Gagal terhubung ke server saat menghapus berita.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleTandaiDibaca(id: number, currentStatus: boolean) {
    if (togglingPesanId === id) return;
    setErrorMsg(null);
    setTogglingPesanId(id);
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
        setErrorMsg(`Gagal memperbarui status pesan (HTTP ${res.status}).`);
        return;
      }
      await loadDashboardData();
    } catch {
      setErrorMsg("Gagal terhubung ke server saat memperbarui pesan.");
    } finally {
      setTogglingPesanId(null);
    }
  }

  function handleLogout() {
    clearTokens();
    router.push("/masuk");
  }

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm font-medium text-slate-700 sm:px-6">
        Memeriksa sesi login pengurus...
      </div>
    );
  }

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;
  const draftCount = beritaList.filter((b) => b.status_terbit === "draf").length;

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0C4A42] focus:outline-none focus:ring-2 focus:ring-teal-700/20";

  return (
    <div>
      {/* Header Dashboard */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700">
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dashboard Pengurus Staf</span>
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-[#072E29] sm:text-3xl">
              Kelola Berita &amp; Pesan Masuk
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-800 transition hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar (Logout)</span>
          </button>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {/* Ringkasan Statistik Dashboard */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Total Berita
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#0C4A42]">{beritaList.length}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-[#0C4A42]">
              <Newspaper className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Berita Draf
              </p>
              <p className="mt-1 text-2xl font-extrabold text-amber-700">{draftCount}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <FileEdit className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Pesan Belum Dibaca
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#072E29]">{unreadCount}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-[#072E29]">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        </div>

        {statusMsg && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-teal-300 bg-teal-50 p-4 text-sm font-semibold text-[#072E29]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0C4A42]" aria-hidden="true" />
            <span>{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-medium text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Tambah / Ubah Berita */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-[#072E29]">
              {editingId ? (
                <Pencil className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
              ) : (
                <Plus className="h-5 w-5 text-[#0C4A42]" aria-hidden="true" />
              )}
              <span>{editingId ? "Ubah Berita" : "Tambah Berita Baru"}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-stone-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Batal Ubah</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSaveBerita} className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="judul" className="block text-sm font-bold text-slate-900">
                Judul Berita
              </label>
              <input
                id="judul"
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Masukkan judul berita"
                maxLength={255}
                required
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="ringkasan" className="block text-sm font-bold text-slate-900">
                Ringkasan Singkat
              </label>
              <input
                id="ringkasan"
                type="text"
                value={ringkasan}
                onChange={(e) => setRingkasan(e.target.value)}
                placeholder="Ringkasan 1–2 kalimat untuk tampilan kartu"
                maxLength={350}
                required
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="isi" className="block text-sm font-bold text-slate-900">
                Isi Berita Lengkap
              </label>
              <textarea
                id="isi"
                rows={5}
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
                placeholder="Tuliskan isi berita lengkap..."
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="status_terbit" className="block text-sm font-bold text-slate-900">
                Status Terbit
              </label>
              <select
                id="status_terbit"
                value={statusTerbit}
                onChange={(e) => setStatusTerbit(e.target.value as "draf" | "terbit")}
                className={inputClass}
              >
                <option value="terbit">Terbit (Publik)</option>
                <option value="draf">Draf (Internal)</option>
              </select>
            </div>

            <div>
              <label htmlFor="gambar_sampul" className="block text-sm font-bold text-slate-900">
                Gambar Sampul (Opsional, maks 4 MB)
              </label>
              <input
                key={fileInputKey}
                id="gambar_sampul"
                type="file"
                accept="image/*"
                onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
                className="mt-1.5 block w-full rounded-xl border border-stone-300 bg-white p-1.5 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#0C4A42] hover:file:bg-teal-100"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={savingBerita}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0C4A42] px-6 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#072E29] disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {savingBerita ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Berita"}
                </span>
              </button>
            </div>
          </form>
        </section>

        {/* Daftar Berita (Responsive: Cards di HP, Table di Desktop) */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-extrabold text-[#072E29]">
            Daftar Berita ({beritaList.length})
          </h2>

          {loadingData ? (
            <p className="mt-4 text-sm text-slate-600">Memuat daftar berita...</p>
          ) : beritaList.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">Belum ada berita tersimpan.</p>
          ) : (
            <>
              {/* Mobile Cards */}
              <div className="mt-4 space-y-3 md:hidden">
                {beritaList.map((item) => {
                  const thumb = normalizeMediaUrl(item.gambar_sampul);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-stone-200 bg-stone-50/50 p-4"
                    >
                      <div className="flex items-start gap-3">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={item.judul}
                            className="h-14 w-20 shrink-0 rounded-lg object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-stone-200 text-slate-500">
                            <ImageIcon className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              item.status_terbit === "terbit"
                                ? "bg-teal-100 text-[#072E29]"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {item.status_terbit === "terbit" ? "Terbit" : "Draf"}
                          </span>
                          <h3 className="mt-1 break-words text-sm font-bold text-slate-900">
                            {item.judul}
                          </h3>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-600">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            <span>{formatTanggalIndonesia(item.tanggal_terbit)}</span>
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-stone-100"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ubah</span>
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDeleteBerita(item.id, item.judul)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100 disabled:opacity-60"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{deletingId === item.id ? "Menghapus..." : "Hapus"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 text-xs font-bold uppercase text-slate-600">
                      <th className="py-3 pr-4">Sampul</th>
                      <th className="py-3 pr-4">Judul</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 pr-4">Tanggal Terbit</th>
                      <th className="py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {beritaList.map((item) => {
                      const thumb = normalizeMediaUrl(item.gambar_sampul);
                      return (
                        <tr key={item.id}>
                          <td className="py-3 pr-4">
                            {thumb ? (
                              <img
                                src={thumb}
                                alt={item.judul}
                                className="h-12 w-16 rounded-lg object-cover object-top"
                              />
                            ) : (
                              <span className="text-xs font-medium text-slate-500">Tanpa foto</span>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-bold text-slate-900">{item.judul}</td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                item.status_terbit === "terbit"
                                  ? "bg-teal-100 text-[#072E29]"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {item.status_terbit === "terbit" ? "Terbit" : "Draf"}
                            </span>
                          </td>
                          <td className="py-3 pr-4 text-slate-700">
                            {formatTanggalIndonesia(item.tanggal_terbit)}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-stone-100"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Ubah</span>
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => handleDeleteBerita(item.id, item.judul)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100 disabled:opacity-60"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{deletingId === item.id ? "Menghapus..." : "Hapus"}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* Daftar Pesan Masuk */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#072E29]">
              Pesan Masuk ({pesanList.length})
            </h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              {unreadCount} Belum Dibaca
            </span>
          </div>

          {loadingData ? (
            <p className="mt-4 text-sm text-slate-600">Memuat pesan masuk...</p>
          ) : pesanList.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">Belum ada pesan masuk.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {pesanList.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl border p-4 ${
                    msg.sudah_dibaca
                      ? "border-stone-200 bg-stone-50"
                      : "border-teal-700/35 bg-teal-50/50"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            msg.sudah_dibaca
                              ? "bg-stone-200 text-slate-800"
                              : "bg-[#0C4A42] text-white"
                          }`}
                        >
                          {msg.sudah_dibaca ? "Sudah Dibaca" : "Belum Dibaca"}
                        </span>
                        <h3 className="break-words text-sm font-bold text-slate-900">
                          {msg.subjek}
                        </h3>
                      </div>
                      <p className="mt-1 break-words text-xs text-slate-700">
                        Dari: <strong className="text-slate-900">{msg.nama}</strong> ({msg.email}) ·{" "}
                        {formatTanggalIndonesia(msg.waktu_kirim, true)} WIB
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={togglingPesanId === msg.id}
                      onClick={() => handleTandaiDibaca(msg.id, msg.sudah_dibaca)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 border-[#0C4A42] bg-white px-3 py-1.5 text-xs font-bold text-[#0C4A42] transition hover:bg-[#0C4A42] hover:text-white disabled:opacity-60"
                    >
                      {msg.sudah_dibaca ? (
                        <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {togglingPesanId === msg.id
                          ? "Menyimpan..."
                          : msg.sudah_dibaca
                            ? "Tandai Belum Dibaca"
                            : "Tandai Sudah Dibaca"}
                      </span>
                    </button>
                  </div>
                  <p className="mt-3 whitespace-pre-line break-words text-sm text-slate-800">
                    {msg.pesan}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
