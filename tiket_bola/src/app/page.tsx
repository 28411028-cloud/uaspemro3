"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { formatRupiah, formatTanggal, previewTotalHarga } from "@/lib/formatters";
import { useAuth } from "@/context/AuthContext";
import type { Match } from "@/lib/types";

export default function HomePage() {
  const { user, admin, logout } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Match | null>(null);
  const [jumlah, setJumlah] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .getMatches()
      .then(setMatches)
      .catch(() => setMessage("Gagal memuat jadwal pertandingan."))
      .finally(() => setLoading(false));
  }, []);

  const handleOrder = async () => {
    if (!user) {
      router.push("/login?redirect=/");
      return;
    }

    if (!selected) return;

    setOrdering(true);
    setMessage("");

    try {
      await api.createPemesanan({
        user_id: user.id,
        match_id: selected.id,
        jumlah,
        status: "pending",
      });
      setMessage("Pemesanan berhasil! Menunggu konfirmasi admin.");
      setSelected(null);
      setJumlah(1);
    } catch {
      setMessage("Pemesanan gagal. Coba lagi nanti.");
    } finally {
      setOrdering(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1976d2] text-sm font-bold text-white">
              TB
            </div>
            <div>
              <p className="font-semibold text-slate-800">Tiket Bola</p>
              <p className="text-xs text-slate-500">Pembelian tiket pertandingan</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden text-sm text-slate-600 sm:inline">
                  Halo, <strong>{user.nama}</strong>
                </span>
                {admin && (
                  <Link
                    href="/dashboard"
                    className="rounded-lg bg-[#0b1437] px-4 py-2 text-sm font-medium text-white hover:bg-[#152055]"
                  >
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-[#1976d2] px-4 py-2 text-sm font-medium text-white hover:bg-[#1565c0]"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <header className="relative overflow-hidden bg-[#0b1437] text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#1976d2] blur-3xl" />
          <div className="absolute -bottom-16 left-10 h-48 w-48 rounded-full bg-emerald-500 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="text-sm font-medium uppercase tracking-widest text-blue-300">
            Musim 2026
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
            Pesan tiket pertandingan sepak bola langsung dari aplikasi.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
            Pilih laga, tentukan jumlah tiket, dan selesaikan pemesanan. Admin
            akan memproses pembayaran melalui dashboard.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {message && (
          <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        )}

        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              Jadwal Pertandingan
            </h2>
            <p className="text-sm text-slate-500">
              Klik pertandingan untuk memesan tiket
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1976d2] border-t-transparent" />
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-slate-500">Belum ada pertandingan tersedia.</p>
            <p className="mt-1 text-sm text-slate-400">
              Admin perlu menambahkan jadwal dari dashboard.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => (
              <button
                key={match.id}
                onClick={() => {
                  setSelected(match);
                  setJumlah(1);
                }}
                className={`rounded-xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                  selected?.id === match.id
                    ? "border-[#1976d2] ring-2 ring-blue-100"
                    : "border-slate-200"
                }`}
              >
                <p className="text-xs font-medium uppercase tracking-wide text-[#1976d2]">
                  {formatTanggal(match.tanggal)}
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-800">
                  {match.tim_home}
                </p>
                <p className="text-sm text-slate-400">vs</p>
                <p className="text-lg font-semibold text-slate-800">
                  {match.tim_away}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-500">{match.stadion}</span>
                  <span className="text-sm font-semibold text-emerald-600">
                    {formatRupiah(match.harga)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-slate-800">Pesan Tiket</h3>
            <p className="mt-1 text-sm text-slate-500">
              {selected.tim_home} vs {selected.tim_away}
            </p>
            <p className="text-xs text-slate-400">{selected.stadion}</p>

            <div className="mt-5">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Jumlah Tiket
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={jumlah}
                onChange={(e) => setJumlah(Number(e.target.value))}
                className="input-field"
              />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
              <span className="text-sm text-slate-600">Total Bayar</span>
              <span className="text-lg font-bold text-slate-800">
                {formatRupiah(previewTotalHarga(selected.harga, jumlah))}
              </span>
            </div>

            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setSelected(null)}
                className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                onClick={handleOrder}
                disabled={ordering}
                className="flex-1 rounded-lg bg-[#1976d2] py-2.5 text-sm font-semibold text-white hover:bg-[#1565c0] disabled:opacity-60"
              >
                {ordering ? "Memproses..." : user ? "Pesan Sekarang" : "Login Dulu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
