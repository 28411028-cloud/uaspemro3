"use client";

import { useEffect, useState } from "react";
import DashboardHeader from "@/components/dashboard/Header";
import StatCard from "@/components/dashboard/StatCard";
import { api } from "@/lib/api";
import { formatRupiah } from "@/lib/formatters";
import type { Match, Pemesanan } from "@/lib/types";
import Link from "next/link";

export default function DashboardPage() {
  const [pemesanan, setPemesanan] = useState<Pemesanan[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getPemesanan(), api.getMatches()])
      .then(([p, m]) => {
        setPemesanan(p);
        setMatches(m);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const pending = pemesanan.filter((p) => p.status === "pending").length;
  const paid = pemesanan.filter((p) => p.status === "paid").length;
  const revenue = pemesanan
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + Number(p.total_harga || 0), 0);

  const recent = [...pemesanan]
    .sort(
      (a, b) =>
        new Date(b.created_at || 0).getTime() -
        new Date(a.created_at || 0).getTime()
    )
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1976d2] border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <DashboardHeader
        title="Ringkasan Operasional"
        subtitle="Pantau pemesanan tiket dan jadwal pertandingan hari ini."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Pertandingan" value={matches.length} hint="Jadwal aktif" />
        <StatCard
          label="Menunggu Bayar"
          value={pending}
          hint="Perlu ditindaklanjuti"
          accent="orange"
        />
        <StatCard
          label="Tiket Terbayar"
          value={paid}
          hint="Pemesanan sukses"
          accent="green"
        />
        <StatCard
          label="Pendapatan"
          value={formatRupiah(revenue)}
          hint="Dari tiket lunas"
          accent="blue"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Pemesanan Terbaru</h2>
            <Link
              href="/dashboard/pemesanan"
              className="text-sm font-medium text-[#1976d2] hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Pelanggan</th>
                  <th className="px-5 py-3">Pertandingan</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-slate-400">
                      Belum ada pemesanan masuk.
                    </td>
                  </tr>
                ) : (
                  recent.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-5 py-3">{item.users?.nama || "-"}</td>
                      <td className="px-5 py-3">
                        {item.matches?.tim_home} vs {item.matches?.tim_away}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-800">Pertandingan Mendatang</h2>
            <Link
              href="/dashboard/jadwal"
              className="text-sm font-medium text-[#1976d2] hover:underline"
            >
              Kelola jadwal
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {matches.slice(0, 4).map((match) => (
              <div key={match.id} className="px-5 py-4">
                <p className="font-medium text-slate-800">
                  {match.tim_home} vs {match.tim_away}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {match.stadion} · {formatRupiah(match.harga)}/tiket
                </p>
              </div>
            ))}
            {matches.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-400">
                Belum ada jadwal. Tambahkan dari menu Jadwal Pertandingan.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    cancel: "bg-rose-50 text-rose-700 ring-rose-200",
  };

  const labels: Record<string, string> = {
    pending: "Pending",
    paid: "Lunas",
    cancel: "Batal",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        styles[status || "pending"] || styles.pending
      }`}
    >
      {labels[status || "pending"] || status}
    </span>
  );
}
