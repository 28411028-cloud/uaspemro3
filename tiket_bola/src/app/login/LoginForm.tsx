"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { checkIsAdminEmail } from "@/lib/auth";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirect = searchParams.get("redirect") || "/";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.login({ email, password });

      if (res.message !== "Login berhasil" || !res.user) {
        setError("Email atau password salah.");
        return;
      }

      login(res.user, email);

      if (checkIsAdminEmail(email)) {
        router.push("/dashboard");
      } else {
        router.push(redirect);
      }
    } catch {
      setError("Tidak bisa terhubung ke server. Pastikan backend sudah jalan.");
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
            Beli tiket pertandingan favoritmu dengan mudah.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Masuk untuk memesan tiket. Admin dapat masuk ke dashboard untuk
            mengelola pemesanan dan jadwal laga.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Admin demo: admin@tiketbola.com
        </p>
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

          <h2 className="text-2xl font-semibold text-slate-800">Masuk Akun</h2>
          <p className="mt-1 text-sm text-slate-500">
            Belum punya akun?{" "}
            <Link href="/register" className="font-medium text-[#1976d2] hover:underline">
              Daftar di sini
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
                placeholder="••••••••"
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
              {loading ? "Memproses..." : "Masuk"}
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
