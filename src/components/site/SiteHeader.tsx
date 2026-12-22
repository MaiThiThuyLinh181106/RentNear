"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatVND, stations } from "@/data/catalog";
import { currentUser, useAuth } from "@/lib/stores/auth-store";
import { currentStation, useDemo, useHydrated } from "@/lib/stores/demo-store";
import { BoxIcon, MapPinIcon, WalletIcon } from "@/components/ui/Icons";
import { SearchBox } from "@/components/rent/SearchBox";
import { ReminderBell } from "@/components/reminders/ReminderBell";

const NAV = [
  { href: "/thue", label: "Đồ cho thuê", match: (p: string) => p.startsWith("/thue") || p.startsWith("/c/") || p.startsWith("/item/") },
  { href: "/#combo", label: "Combo", match: (p: string) => p.startsWith("/combo/") },
  { href: "/tram", label: "Tìm tủ", match: (p: string) => p.startsWith("/tram") },
];

/** Thanh menu ngang cho màn hình máy tính (trên điện thoại dùng thanh tiêu đề và thanh tab dưới). */
export function SiteHeader() {
  const pathname = usePathname();
  const state = useDemo();
  const auth = useAuth();
  const hydrated = useHydrated();
  const station = hydrated ? currentStation(state) : stations[0];
  const user = hydrated ? currentUser(auth) : null;

  return (
    <div className="sticky top-0 z-40 hidden lg:block">
      <div className="bg-amber-300 text-amber-950">
        <p className="mx-auto max-w-6xl px-8 py-2 text-center text-sm">
          🎁 <b>Lượt thuê đầu tiên miễn tiền thuê ngày đầu.</b> Lấy đồ ở tủ sảnh chung cư 24/7, trả xong là hoàn cọc.
        </p>
      </div>
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="RentNear, về trang chủ">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand-600 font-display text-base font-bold text-white">R</span>
            <span className="font-display text-xl font-bold text-brand-900">RentNear</span>
            <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-950">DEMO</span>
          </Link>

          <nav className="flex items-center gap-1 text-[15px]">
            {NAV.map((n) => {
              const active = n.match(pathname);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`rounded-full px-3 py-2 transition ${active ? "bg-brand-50 font-semibold text-brand-800" : "text-slate-600 hover:bg-slate-100 hover:text-ink"}`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <SearchBox className="w-64 xl:w-80" placeholder="Tìm đồ, ví dụ: may chieu" />

          <div className="ml-auto flex items-center gap-2 text-sm">
            <Link href="/tram" className="flex max-w-44 items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 hover:border-brand-300" title="Đổi trạm">
              <MapPinIcon className="size-4 shrink-0 text-brand-600" />
              <span className="truncate font-medium">{station.name}</span>
            </Link>
            <Link href="/orders" className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-ink" title="Đơn thuê">
              <BoxIcon className="size-4" /> <span className="hidden xl:inline">Đơn thuê</span>
            </Link>
            <ReminderBell />
            <Link href="/wallet" className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-ink">
              <WalletIcon className="size-4" /> {hydrated ? formatVND(state.wallet) : "Ví"}
            </Link>
            <Link
              href="/account"
              aria-label="Tài khoản"
              className="flex size-9 items-center justify-center rounded-full bg-brand-100 font-display font-bold text-brand-800 hover:bg-brand-200"
            >
              {user?.name.trim().split(/\s+/).pop()?.[0]?.toUpperCase() ?? "?"}
            </Link>
          </div>
        </div>
      </header>
    </div>
  );
}
