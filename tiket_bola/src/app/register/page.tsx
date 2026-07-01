"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);

    try {
      const user = await api.register({ nama, email, password });
      login(user, email);
      router.push("/");
    } catch {
      setError("Registrasi gagal. Email mungkin sudah terdaftar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-[#0b1437] p-10 text-white lg:flex">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1976d2] font-bold">
              TB
            </div>
            <span className="text-lg font-semibold">Tiket Bola</span>
          </div>
          <h1 className="mt-16 max-w-md text-4xl font-bold leading-tight">
            Gabung dan amankan kursimu di tribun stadion.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Buat akun gratis untuk memesan tiket pertandingan sepak bola
            terbaru di berbagai stadion.
          </p>
        </div>
        <p className="text-xs text-slate-500">UAS Pemrograman Web · Tiket Bola</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-[#f4f6f9] p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1976d2] text-sm font-bold text-white">
                TB
              </div>
              <span className="font-semibold text-slate-800">Tiket Bola</span>
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-slate-800">Buat Akun Baru</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-medium text-[#1976d2] hover:underline">
              Masuk di sini
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Nama Lengkap
              </span>
              <input
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Budi Santoso"
                className="input-field"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="input-field"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Password
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="input-field"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">
                Konfirmasi Password
              </span>
              <input
                type="password"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Ulangi password"
                className="input-field"
              />
            </label>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1976d2] py-3 text-sm font-semibold text-white transition hover:bg-[#1565c0] disabled:opacity-60"
            >
              {loading ? "Mendaftar..." : "Daftar Sekarang"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 block text-center text-sm text-slate-500 hover:text-slate-700"
          >
            ← Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
