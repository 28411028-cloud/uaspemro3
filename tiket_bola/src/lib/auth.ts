import type { User } from "./types";

const USER_KEY = "tiket_bola_user";
const ADMIN_KEY = "tiket_bola_admin";

export const ADMIN_EMAIL = "admin@tiketbola.com";

export function saveUser(user: User, isAdmin = false) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(ADMIN_KEY, isAdmin ? "1" : "0");
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function isAdmin(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ADMIN_KEY) === "1";
}

export function clearAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

export function checkIsAdminEmail(email: string) {
  return email.toLowerCase() === ADMIN_EMAIL;
}
