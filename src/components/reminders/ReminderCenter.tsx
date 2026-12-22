"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useDemo, useHydrated } from "@/lib/stores/demo-store";
import { remindersFor, shouldPop } from "@/lib/reminders";
import { markPopped, showToast, useReminderPrefs, useToast } from "@/lib/stores/reminder-store";
import { useNow } from "@/lib/use-now";

/**
 * Mỗi phút xem có việc mới cần nhắc không: hiện thông báo nổi trong trang và, nếu khách đã bật,
 * gửi thông báo của trình duyệt. Mỗi nhắc chỉ báo một lần. Trình duyệt chỉ báo được khi trang
 * RentNear đang mở (kể cả ở tab nền); muốn nhắc cả khi đóng trang cần Zalo OA hoặc máy chủ gửi push.
 */
export function ReminderCenter() {
  const state = useDemo();
  const hydrated = useHydrated();
  const prefs = useReminderPrefs();
  const now = useNow();
  const toast = useToast();

  const list = hydrated && now ? remindersFor(state, now) : [];
  const fresh = list.filter((r) => shouldPop(r, now) && !prefs.popped.includes(r.id));
  const key = fresh.map((r) => r.id).join("|");

  useEffect(() => {
    if (!key) return;
    const ids = key.split("|");
    const first = fresh[0];
    showToast(first);
    if (prefs.notify && typeof Notification !== "undefined" && Notification.permission === "granted") {
      for (const r of fresh) {
        try {
          new Notification(r.title, { body: r.text, tag: r.id, icon: "/icon.svg" });
        } catch {
          // Một số trình duyệt điện thoại chỉ cho gửi thông báo qua service worker: bỏ qua.
        }
      }
    }
    markPopped(
      ids,
      list.map((r) => r.id),
    );
    // Chỉ chạy khi có nhắc mới (key đổi).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => showToast(null), 8000);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-sm lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0">
      <div
        className={`animate-slide-up rounded-2xl border-l-4 bg-white p-4 shadow-2xl ring-1 ring-slate-200 ${
          toast.tone === "danger" ? "border-l-rose-500" : toast.tone === "warn" ? "border-l-amber-400" : "border-l-brand-500"
        }`}
      >
        <p className="text-[11px] font-medium text-slate-500">🔔 RentNear nhắc bạn</p>
        <p className="mt-0.5 text-sm font-semibold">{toast.title}</p>
        <p className="mt-1 text-xs text-slate-600">{toast.text}</p>
        <div className="mt-3 flex gap-2 text-sm">
          <Link href={toast.href} onClick={() => showToast(null)} className="rounded-full bg-brand-600 px-4 py-1.5 font-semibold text-white">
            Xem đơn
          </Link>
          <button type="button" onClick={() => showToast(null)} className="rounded-full px-3 py-1.5 text-slate-500 hover:bg-slate-100">
            Để sau
          </button>
        </div>
      </div>
    </div>
  );
}
