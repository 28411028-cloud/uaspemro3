import type { LoginResponse, Match, Pemesanan, User } from "./types";

// Lewat proxy Next.js (/backend -> http://localhost:3000) agar tidak kena CORS
const API_URL = process.env.NEXT_PUBLIC_API_BASE || "/backend";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request gagal" }));
    throw new Error(err.message || "Request gagal");
  }

  return res.json();
}

export const api = {
  register: (body: { nama: string; email: string; password: string }) =>
    request<User>("/user/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<LoginResponse>("/user/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getMatches: () => request<Match[]>("/matches"),

  createMatch: (body: {
    tim_home: string;
    tim_away: string;
    stadion: string;
    tanggal: string;
    harga: string | number;
  }) =>
    request<Match>("/matches", { method: "POST", body: JSON.stringify(body) }),

  updateMatch: (
    id: number,
    body: Partial<{
      tim_home: string;
      tim_away: string;
      stadion: string;
      tanggal: string;
      harga: string | number;
    }>
  ) =>
    request<Match>(`/matches/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteMatch: (id: number) =>
    request<{ message: string }>(`/matches/${id}`, { method: "DELETE" }),

  getPemesanan: () => request<Pemesanan[]>("/pemesanan"),

  createPemesanan: (body: {
    user_id: number;
    match_id: number;
    jumlah: number;
    status?: string;
  }) =>
    request<Pemesanan>("/pemesanan", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  updatePemesanan: (
    id: number,
    body: Partial<{ status: string; jumlah: number }>
  ) =>
    request<Pemesanan>(`/pemesanan/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deletePemesanan: (id: number) =>
    request<{ message: string }>(`/pemesanan/${id}`, { method: "DELETE" }),
};
