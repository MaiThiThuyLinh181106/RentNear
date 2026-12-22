/**
 * Nhắc việc đã xem / đã báo của từng tài khoản và lựa chọn bật thông báo trình duyệt.
 * Lưu trên trình duyệt (localStorage), không đồng bộ lên máy chủ.
 */

import { useSyncExternalStore } from "react";
import { currentUserId, subscribeAuth } from "@/lib/stores/auth-store";

export type ReminderPrefs = {
  /** Nhắc đã mở xem trong chuông. */
  seen: string[];
  /** Nhắc đã hiện thông báo nổi (mỗi nhắc chỉ hiện một lần). */
  popped: string[];
  /** Khách đã bật thông báo của trình duyệt. */
  notify: boolean;
};

const PREFIX = "rentnear-reminders-v1:";
const EMPTY: ReminderPrefs = { seen: [], popped: [], notify: false };
let cache: ReminderPrefs | null = null;
let cacheKey: string | null = null;
const listeners = new Set<() => void>();

function key() {
  return PREFIX + (currentUserId() ?? "guest");
}

function read(): ReminderPrefs {
  const k = key();
  if (cache && cacheKey === k) return cache;
  cacheKey = k;
  try {
    const raw = window.localStorage.getItem(k);
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<ReminderPrefs>) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(fn: (p: ReminderPrefs) => ReminderPrefs) {
  const next = fn(read());
  cache = next;
  try {
    window.localStorage.setItem(key(), JSON.stringify(next));
  } catch {
    // Bỏ qua.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const unsubAuth = subscribeAuth(listener);
  return () => {
    listeners.delete(listener);
    unsubAuth();
  };
}

export function useReminderPrefs(): ReminderPrefs {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Đánh dấu đã xem; chỉ giữ lại các nhắc còn hiệu lực để dữ liệu không phình ra. */
export function markSeen(ids: string[]) {
  write((p) => (ids.every((id) => p.seen.includes(id)) && p.seen.length === ids.length ? p : { ...p, seen: ids }));
}

export function markPopped(ids: string[], current: string[]) {
  write((p) => ({ ...p, popped: [...new Set([...p.popped.filter((id) => current.includes(id)), ...ids])] }));
}

export function setNotify(on: boolean) {
  write((p) => ({ ...p, notify: on }));
}

// ---------- Thông báo nổi đang hiện (không lưu) ----------

export type Toast = { id: string; tone: "info" | "warn" | "danger"; title: string; text: string; href: string };

let toast: Toast | null = null;
const toastListeners = new Set<() => void>();

export function showToast(t: Toast | null) {
  toast = t;
  toastListeners.forEach((l) => l());
}

function subscribeToast(listener: () => void) {
  toastListeners.add(listener);
  return () => toastListeners.delete(listener);
}

export function useToast() {
  return useSyncExternalStore(
    subscribeToast,
    () => toast,
    () => null,
  );
}
