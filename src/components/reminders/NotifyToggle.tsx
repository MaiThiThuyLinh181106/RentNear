"use client";

import { useState } from "react";
import { setNotify, useReminderPrefs } from "@/lib/stores/reminder-store";

type Support = "unsupported" | "denied" | "ok";

function support(): Support {
  if (typeof window === "undefined" || typeof Notification === "undefined") return "unsupported";
  return Notification.permission === "denied" ? "denied" : "ok";
}

/** Bật hoặc tắt thông báo của trình duyệt cho các nhắc trả đồ, nhận đồ. */
export function NotifyToggle() {
  const prefs = useReminderPrefs();
  const [status, setStatus] = useState<Support>(support);
  const on = prefs.notify && status === "ok" && typeof Notification !== "undefined" && Notification.permission === "granted";

  async function toggle() {
    if (on) {
      setNotify(false);
      return;
    }
    if (typeof Notification === "undefined") return;
    const result = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (result === "granted") {
      setNotify(true);
      new Notification("Đã bật thông báo RentNear", { body: "Bạn sẽ được nhắc khi sắp đến hạn trả đồ hoặc tới giờ nhận đồ đặt trước.", icon: "/icon.svg" });
    }
    setStatus(support());
  }

  return (
    <section className="rounded-2xl bg-white p-4 text-sm shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <h2 className="font-semibold">🔔 Nhắc trả đồ</h2>
          <p className="mt-1 text-xs text-gray-500">
            Chuông ở thanh trên luôn hiện các việc cần làm. Bật thêm thông báo của trình duyệt để được nhắc trước hạn trả 1 ngày, khi
            quá hạn và trước giờ nhận đồ đặt trước. Thông báo chỉ đến khi trang RentNear đang mở (kể cả ở tab nền).
          </p>
          {status === "denied" ? (
            <p className="mt-2 text-xs text-rose-700">Trình duyệt đang chặn thông báo của trang này. Hãy cho phép trong phần cài đặt trang của trình duyệt.</p>
          ) : null}
          {status === "unsupported" ? <p className="mt-2 text-xs text-amber-800">Trình duyệt này không hỗ trợ thông báo, bạn vẫn xem được nhắc ở chuông.</p> : null}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Thông báo của trình duyệt"
          onClick={toggle}
          disabled={status !== "ok"}
          className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-40 ${on ? "bg-brand-600" : "bg-gray-300"}`}
        >
          <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${on ? "left-[1.375rem]" : "left-0.5"}`} />
        </button>
      </div>
    </section>
  );
}
