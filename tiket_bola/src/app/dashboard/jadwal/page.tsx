"use client";

import { FormEvent, useEffect, useState } from "react";
import DashboardHeader from "@/components/dashboard/Header";
import { api } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/formatters";
import type { Match } from "@/lib/types";

const emptyForm = {
  tim_home: "",
  tim_away: "",
  stadion: "",
  tanggal: "",
  harga: "",
};

export default function JadwalPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const loadMatches = () => {
    setLoading(true);
    api
      .getMatches()
      .then(setMatches)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      tim_home: form.tim_home,
      tim_away: form.tim_away,
      stadion: form.stadion,
      tanggal: form.tanggal,
      harga: form.harga,
    };

    try {
      if (editId) {
        await api.updateMatch(editId, payload);
      } else {
        await api.createMatch(payload);
      }
      resetForm();
      loadMatches();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menyimpan jadwal");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (match: Match) => {
    setEditId(match.id);
    setShowForm(true);
    setForm({
      tim_home: match.tim_home || "",
      tim_away: match.tim_away || "",
      stadion: match.stadion || "",
      tanggal: match.tanggal ? match.tanggal.slice(0, 10) : "",
      harga: String(match.harga || ""),
    });
  };

  const removeMatch = async (id: number) => {
    if (!confirm("Hapus jadwal pertandingan ini?")) return;
    try {
      await api.deleteMatch(id);
      loadMatches();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus");
    }
  };

  return (
    <div>
      <DashboardHeader
        title="Jadwal Pertandingan"
        subtitle="Input dan kelola jadwal laga beserta harga tiket."
        action={
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-lg bg-[#1976d2] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#1565c0]"
          >
            + Tambah Jadwal
          </button>
        }
      />

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="mb-4 font-semibold text-slate-800">
            {editId ? "Edit Jadwal" : "Jadwal Baru"}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Tim Home">
              <input
                required
                value={form.tim_home}
                onChange={(e) => setForm({ ...form, tim_home: e.target.value })}
                placeholder="Persija Jakarta"
                className="input-field"
              />
            </Field>
            <Field label="Tim Away">
              <input
                required
                value={form.tim_away}
                onChange={(e) => setForm({ ...form, tim_away: e.target.value })}
                placeholder="Arema FC"
                className="input-field"
              />
            </Field>
            <Field label="Stadion">
              <input
                required
                value={form.stadion}
                onChange={(e) => setForm({ ...form, stadion: e.target.value })}
                placeholder="GBK Senayan"
                className="input-field"
              />
            </Field>
            <Field label="Tanggal Pertandingan">
              <input
                required
                type="date"
                value={form.tanggal}
                onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                className="input-field"
              />
            </Field>
            <Field label="Harga Tiket (Rp)">
              <input
                required
                type="number"
                min="0"
                value={form.harga}
                onChange={(e) => setForm({ ...form, harga: e.target.value })}
                placeholder="150000"
                className="input-field"
              />
            </Field>
          </div>
          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#1976d2] px-5 py-2 text-sm font-medium text-white hover:bg-[#1565c0] disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Simpan Jadwal"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-200 px-5 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1976d2] border-t-transparent" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="bg-[#0b1437] text-xs uppercase tracking-wide text-slate-300">
                <tr>
                  <th className="px-5 py-3.5">Pertandingan</th>
                  <th className="px-5 py-3.5">Stadion</th>
                  <th className="px-5 py-3.5">Tanggal</th>
                  <th className="px-5 py-3.5">Harga</th>
                  <th className="px-5 py-3.5">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {matches.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                      Belum ada jadwal. Klik &quot;Tambah Jadwal&quot; untuk mulai.
                    </td>
                  </tr>
                ) : (
                  matches.map((match) => (
                    <tr
                      key={match.id}
                      className="border-t border-slate-100 even:bg-slate-50/60"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-800">
                          {match.tim_home}{" "}
                          <span className="text-slate-400">vs</span> {match.tim_away}
                        </p>
                      </td>
                      <td className="px-5 py-3">{match.stadion}</td>
                      <td className="px-5 py-3">{formatTanggal(match.tanggal)}</td>
                      <td className="px-5 py-3 font-medium">
                        {formatRupiah(match.harga)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-3">
                          <button
                            onClick={() => startEdit(match)}
                            className="text-[#1976d2] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => removeMatch(match.id)}
                            className="text-rose-600 hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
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

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}
