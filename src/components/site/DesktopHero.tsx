"use client";

import Link from "next/link";
import { stations } from "@/data/catalog";
import { currentStation, useDemo, useHydrated } from "@/lib/stores/demo-store";
import { MapPinIcon } from "@/components/ui/Icons";
import { LockerArt } from "@/components/site/LockerArt";
import { SearchBox } from "@/components/rent/SearchBox";

/** Đầu trang chủ trên máy tính: câu chào, 2 nút chính, trạm đang chọn và tranh tủ thông minh. */
export function DesktopHero() {
  const state = useDemo();
  const hydrated = useHydrated();
  const station = hydrated ? currentStation(state) : stations[0];

  return (
    <section className="hidden bg-gradient-to-b from-brand-50 to-white lg:block">
      <div className="mx-auto grid max-w-6xl grid-cols-[1.1fr_1fr] items-center gap-12 px-8 py-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">Trạm thuê đồ trong chung cư · Hà Nội</p>
          <h1 className="mt-3 text-5xl font-bold leading-[1.1] text-brand-900">
            Cần là có,
            <br />
            ngay trong khu nhà bạn.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
            Thuê máy hút bụi, lều cắm trại, máy chiếu và hơn 30 món khác từ tủ thông minh ở sảnh tòa nhà. Không mua, không chờ, trả xong là hoàn cọc.
          </p>
          <SearchBox className="mt-7 max-w-lg" />
          <div className="mt-5 flex gap-3">
            <Link href="/thue" className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700">
              Xem đồ cho thuê
            </Link>
            <Link href="/tram" className="rounded-full border border-brand-200 bg-white px-6 py-3 font-semibold text-brand-800 hover:border-brand-400">
              Tìm tủ gần nhà
            </Link>
          </div>
          <Link href="/tram" className="mt-8 flex max-w-md items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 hover:ring-brand-300">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <MapPinIcon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-slate-500">Trạm của bạn · mở 24/7</span>
              <span className="block truncate font-display font-semibold">{station.name}</span>
              <span className="block truncate text-xs text-slate-500">{station.spot}</span>
            </span>
            <span className="text-sm font-semibold text-brand-700">Đổi trạm</span>
          </Link>
        </div>
        <div className="relative">
          <span className="absolute inset-6 rounded-[3rem] bg-amber-100" aria-hidden />
          <LockerArt className="relative w-full" />
        </div>
      </div>
    </section>
  );
}
