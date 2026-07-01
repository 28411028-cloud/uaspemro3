"use client";

import { useEffect, useState } from "react";
import DashboardHeader from "@/components/dashboard/Header";
import { api } from "@/lib/api";
import { formatRupiah, formatTanggalJam } from "@/lib/formatters";
import type { Pemesanan, TicketStatus } from "@/lib/types";

export default function PemesananPage() {
  const [data, setData] = useState<Pemesanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | TicketStatus>("all");
  const [updating, setUpdating] = useState<number | null>(null);

  const loadData = () => {
    setLoading(true);
    api
      .getPemesanan()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered =
    filter === "all" ? data : data.filter((item) => item.status === filter);

  const updateStatus = async (id: number, status: TicketStatus) => {
    setUpdating(id);
    try {
      await api.updatePemesanan(id, { status });
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal update status");
    } finally {
      setUpdating(null);
    }
  };

  const removeOrder = async (id: number) => {
    if (!confirm("Hapus pemesanan ini?")) return;
    try {
      await api.deletePemesanan(id);
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus");
    }
  };

  return (
    <div>
      <DashboardHeader
        title="Pemesanan Tiket"
        subtitle="Layani pembelian tiket — konfirmasi pembayaran atau batalkan pesanan."
        action={
          <div className="flex gap-2">
            {(["all", "pending", "paid", "cancel"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  filter === item
                    ? "bg-[#1976d2] text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {item === "all"
                  ? "Semua"
                  : item === "pending"
                    ? "Pending"
                    : item === "paid"
                      ? "Lunas"
                      : "Batal"}
              </button>
            ))}
          </div>
        }
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1976d2] border-t-transparent" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-[#0b1437] text-xs uppercase tracking-wide text-slate-300">
                <tr>
                  <th className="px-5 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Pelanggan</th>
                  <th className="px-5 py-3.5">Pertandingan</th>
                  <th className="px-5 py-3.5">Jumlah</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-10 text-center text-slate-400">
                      Tidak ada data pemesanan.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="border-t border-slate-100 even:bg-slate-50/60"
                    >
                      <td className="px-5 py-3 font-mono text-xs text-slate-500">
                        #{item.id}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-800">
                          {item.users?.nama || "-"}
                        </p>
                        <p className="text-xs text-slate-500">{item.users?.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p>
                          {item.matches?.tim_home} vs {item.matches?.tim_away}
                        </p>
                        <p className="text-xs text-slate-500">{item.matches?.stadion}</p>
                      </td>
                      <td className="px-5 py-3">{item.jumlah} tiket</td>
                      <td className="px-5 py-3 font-medium">
                        {formatRupiah(item.total_harga)}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">
                        {formatTanggalJam(item.created_at)}
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={item.status || "pending"}
                          disabled={updating === item.id}
                          onChange={(e) =>
                            updateStatus(item.id, e.target.value as TicketStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-[#1976d2] focus:ring-2 focus:ring-blue-100"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Lunas</option>
                          <option value="cancel">Batal</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => removeOrder(item.id)}
                          className="text-sm text-rose-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
