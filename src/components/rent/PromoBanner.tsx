"use client";

import Link from "next/link";
import { useState } from "react";
import { formatVND, getItem, MEMBERSHIP } from "@/data/catalog";
import { activeOrders, formatTime, isReserved, useDemo, useHydrated } from "@/lib/stores/demo-store";
import { ItemPhoto } from "@/components/ui/ItemPhoto";

/** Dải thông báo ở trang chủ: đơn đang chờ lấy, lượt thuê miễn phí hoặc gói hội viên. */
export function PromoBanner() {
  const state = useDemo();
  const hydrated = useHydrated();
  const [now] = useState(() => (typeof window === "undefined" ? 0 : Date.now()));
  const orders = hydrated ? activeOrders(state) : [];
  // Ưu tiên đơn cần làm ngay (lấy hoặc trả đồ), sau đó tới đơn đặt trước gần nhất.
  const pending = [...orders.filter((o) => !isReserved(o, now)), ...orders.filter((o) => isReserved(o, now)).reverse()];

  if (pending.length > 0) {
    const o = pending[0];
    if (isReserved(o, now) && o.startAt) {
      const first = getItem(o.lines[0].itemId);
      return (
        <Link href="/orders" className="flex items-center gap-3 rounded-2xl border border-violet-300 bg-violet-50 p-3">
          {first ? <ItemPhoto item={first} size={56} className="size-14 shrink-0 rounded-xl" /> : null}
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-violet-900">Bạn đã đặt trước đồ</span>
            <span className="mt-0.5 block text-sm text-violet-900/80">
              Đơn {o.code} · nhận từ {formatTime(o.startAt)}. Bấm để xem chi tiết.
            </span>
          </span>
        </Link>
      );
    }
    const first = getItem(o.lines[0].itemId);
    return (
      <Link href="/orders" className="flex items-center gap-3 rounded-2xl border border-brand-500 bg-brand-50 p-3">
        {first ? <ItemPhoto item={first} size={56} className="size-14 shrink-0 rounded-xl" /> : null}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-brand-700">
            {o.status === "paid" ? "Đồ đang chờ bạn ở tủ" : "Bạn đang thuê đồ"}
          </span>
          <span className="mt-0.5 block text-sm text-brand-700/80">
            {o.status === "paid"
              ? `Đơn ${o.code} · ngăn #${o.lines.map((l) => l.lockerId).join(", #")}. Bấm để quét QR mở tủ.`
              : `Đơn ${o.code}. Bấm để xem hạn trả và trả đồ.`}
          </span>
        </span>
      </Link>
    );
  }

  if (hydrated && state.freeFirstUsed) {
    return (
      <Link href="/account" className="block rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <p className="font-semibold text-amber-900">⭐ Gói Hội viên {formatVND(MEMBERSHIP.price)}/tháng</p>
        <p className="mt-1 text-sm text-amber-800">
          {MEMBERSHIP.freeRentals} lượt thuê đồ Phổ thông, Trung cấp + giảm {MEMBERSHIP.premiumDiscount * 100}% đồ Cao cấp.
        </p>
      </Link>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
      <p className="font-semibold text-amber-900">🎁 Lượt thuê đầu tiên miễn phí</p>
      <p className="mt-1 text-sm text-amber-800">Đơn đầu tiên được miễn tiền thuê ngày đầu, tự áp dụng khi thanh toán.</p>
    </div>
  );
}
