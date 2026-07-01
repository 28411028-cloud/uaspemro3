export type TicketStatus = "pending" | "paid" | "cancel";

export interface User {
  id: number;
  nama: string | null;
  email: string | null;
  password?: string | null;
  created_at?: string | null;
}

export interface Match {
  id: number;
  tim_home: string | null;
  tim_away: string | null;
  stadion: string | null;
  tanggal: string | null;
  harga: number | string | null;
  created_at?: string | null;
}

export interface Pemesanan {
  id: number;
  user_id: number | null;
  match_id: number | null;
  jumlah: number | null;
  total_harga: number | string | null;
  status: TicketStatus | null;
  created_at?: string | null;
  users?: User | null;
  matches?: Match | null;
}

export interface LoginResponse {
  message: string;
  user?: User;
}
