"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDemo, useHydrated } from "@/lib/stores/demo-store";
import { remindersFor, type Reminder, type ReminderTone } from "@/lib/reminders";
import { markSeen, useReminderPrefs } from "@/lib/stores/reminder-store";
import { useNow } from "@/lib/use-now";
import { BellIcon } from "@/components/ui/Icons";

const TONE: Record<ReminderTone, string> = {
  danger: "border-l-rose-500",
  warn: "border-l-amber-400",
  info: "border-l-brand-500",
};

/** Chuông thông báo ở thanh tiêu đề: số nhắc chưa xem, bấm để mở danh sách kiểu tin nhắn Zalo OA. */
export function ReminderBell({ variant = "light" }: { variant?: "light" | "dark" }) {
  const state = useDemo();
  const hydrated = useHydrated();
  const prefs = useReminderPrefs();
  const now = useNow();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const list = hydrated && now ? remindersFor(state, now) : [];
  const unread = list.filter((r) => !prefs.seen.includes(r.id)).length;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  function toggle() {
    if (!open) markSeen(list.map((r) => r.id));
    setOpen(!open);
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread ? `Thông báo, ${unread} chưa xem` : "Thông báo"}
        aria-expanded={open}
        className={`relative flex size-9 items-center justify-center rounded-full ${
          variant === "dark" ? "hover:bg-white/10" : "text-slate-600 hover:bg-slate-100 hover:text-ink"
        }`}
      >
        <BellIcon className="size-5" />
        {unread ? (
          <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-white">
            {unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="fixed inset-x-3 top-16 z-50 max-h-[70dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white text-ink shadow-xl lg:absolute lg:inset-x-auto lg:right-0 lg:top-11 lg:w-96">
          <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3">
            <span className="flex size-7 items-center justify-center rounded-full bg-brand-600 font-display text-xs font-bold text-white">R</span>
            <div>
              <p className="text-sm font-semibold">RentNear</p>
              <p className="text-[11px] text-slate-500">Tin nhắc giống Zalo OA của RentNear</p>
            </div>
          </div>
          {list.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">Không có việc gì cần nhắc. Đơn sắp đến hạn trả sẽ hiện ở đây.</p>
          ) : (
            <ul className="space-y-2 p-3">
              {list.map((r) => (
                <ReminderRow key={r.id} r={r} onClick={() => setOpen(false)} />
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

function ReminderRow({ r, onClick }: { r: Reminder; onClick: () => void }) {
  return (
    <li>
      <Link href={r.href} onClick={onClick} className={`block rounded-xl border-l-4 bg-slate-50 p-3 text-left hover:bg-slate-100 ${TONE[r.tone]}`}>
        <p className="text-sm font-semibold">{r.title}</p>
        <p className="mt-0.5 text-xs text-slate-600">{r.text}</p>
      </Link>
    </li>
  );
}
