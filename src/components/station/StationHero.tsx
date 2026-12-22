"use client";

import Link from "next/link";
import { currentStation, useDemo, useHydrated } from "@/lib/stores/demo-store";
import { stations } from "@/data/catalog";
import { ChevronRightIcon, MapPinIcon } from "@/components/ui/Icons";
import { SearchBox } from "@/components/rent/SearchBox";

/** Đầu trang chủ trên điện thoại: trạm đang chọn, nút đổi trạm, câu chào và ô tìm đồ. */
export function StationHero() {
  const state = useDemo();
  const hydrated = useHydrated();
  const station = hydrated ? currentStation(state) : stations[0];

  return (
    <section className="relative bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 px-4 pb-16 pt-4 text-white">
      <span className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <span className="absolute -right-10 -top-16 size-48 rounded-full bg-white/10" />
        <span className="absolute -bottom-20 -left-10 size-40 rounded-full bg-white/5" />
      </span>
      <Link
        href="/tram"
        className="relative flex items-center gap-3 rounded-2xl bg-white/15 p-3 ring-1 ring-white/20 backdrop-blur-sm"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-white text-brand-700">
          <MapPinIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] uppercase tracking-wide text-white/75">Trạm của bạn · mở 24/7</span>
          <span className="block truncate font-display font-semibold">{station.name}</span>
          <span className="block truncate text-xs text-white/80">{station.spot}</span>
        </span>
        <span className="flex items-center text-xs font-semibold">
          Đổi trạm <ChevronRightIcon className="size-4" />
        </span>
      </Link>
      <h2 className="relative mt-5 text-2xl font-bold leading-tight">
        Cần là có,
        <br />
        ngay trong khu nhà bạn.
      </h2>
      <p className="relative mt-1 text-sm text-white/85">Không mua. Không chờ. Không nhờ.</p>
      <SearchBox className="relative z-30 mt-4" />
    </section>
  );
}
