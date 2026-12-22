"use client";

import { useMemo, useState } from "react";
import { categories, combos, items, stations, TIER_LABEL, type CategorySlug, type Tier } from "@/data/catalog";
import { available, currentStation, setStation, useDemo, useHydrated } from "@/lib/stores/demo-store";
import { ItemCard } from "@/components/rent/ItemCard";
import { matchItem } from "@/lib/search";
import { ComboCard } from "@/components/rent/ComboCard";
import { LockerArt } from "@/components/site/LockerArt";

type Sort = "popular" | "price-asc" | "price-desc";

const SORT_LABEL: Record<Sort, string> = {
  popular: "Phổ biến",
  "price-asc": "Giá thuê thấp đến cao",
  "price-desc": "Giá thuê cao đến thấp",
};

const TIERS: Tier[] = ["pho-thong", "trung-cap", "cao-cap"];

/**
 * Trang xem đồ kiểu "thư viện đồ dùng": trên máy tính có cột lọc bên trái (tìm kiếm, trạm, danh mục,
 * phân khúc), lưới ảnh đồ bên phải; trên điện thoại là ô tìm kiếm, dải nhãn danh mục và lưới 2 cột.
 */
export function CatalogBrowser({ initialCategory, initialQuery = "" }: { initialCategory?: CategorySlug; initialQuery?: string }) {
  const state = useDemo();
  const hydrated = useHydrated();
  const [query, setQuery] = useState(initialQuery);
  const [cats, setCats] = useState<CategorySlug[]>(initialCategory ? [initialCategory] : []);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<Sort>("popular");

  const station = hydrated ? currentStation(state) : stations[0];
  const count = (id: string) => (hydrated ? available(state, id) : undefined);

  const list = useMemo(() => {
    const filtered = items.filter(
      (i) =>
        (cats.length === 0 || cats.includes(i.category)) &&
        (tiers.length === 0 || tiers.includes(i.tier)) &&
        matchItem(i, query) &&
        (!onlyAvailable || !hydrated || available(state, i.id) > 0),
    );
    if (sort === "price-asc") return [...filtered].sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (sort === "price-desc") return [...filtered].sort((a, b) => b.pricePerDay - a.pricePerDay);
    return [...filtered].sort((a, b) => Number(!!b.popular) - Number(!!a.popular));
  }, [query, cats, tiers, onlyAvailable, sort, hydrated, state]);

  const comboList = combos.filter((c) => cats.length === 0 || cats.includes(c.category));
  const heading = cats.length === 1 ? categories.find((c) => c.slug === cats[0])!.name : "Đồ cho thuê";
  const sub =
    cats.length === 1
      ? categories.find((c) => c.slug === cats[0])!.description
      : `${items.length} món trong ${categories.length} nhóm, lấy ngay ở tủ trong khu nhà bạn.`;

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <main className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8">
      {/* Đầu trang trên máy tính */}
      <section className="hidden items-center justify-between gap-8 py-10 lg:flex">
        <div>
          <h1 className="text-4xl font-bold text-brand-900">{heading}</h1>
          <p className="mt-2 max-w-xl text-slate-600">{sub}</p>
        </div>
        <LockerArt className="h-36 w-auto shrink-0" />
      </section>

      {/* Thanh lọc trên điện thoại */}
      <div className="sticky top-14 z-10 flex flex-col gap-2 bg-slate-50/95 px-4 pb-2 pt-3 backdrop-blur lg:hidden">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm đồ, ví dụ: máy chiếu"
          aria-label="Tìm đồ"
          className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
        />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <Chip active={cats.length === 0} onClick={() => setCats([])}>
            Tất cả
          </Chip>
          {categories.map((c) => (
            <Chip key={c.slug} active={cats.includes(c.slug)} onClick={() => setCats(cats.length === 1 && cats[0] === c.slug ? [] : [c.slug])}>
              {c.emoji} {c.name}
            </Chip>
          ))}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[250px_1fr] lg:gap-10">
        {/* Cột lọc trên máy tính */}
        <aside className="hidden lg:block">
          <div className="sticky top-32 flex flex-col gap-6 text-sm">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm đồ…"
              aria-label="Tìm đồ"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 outline-none shadow-sm focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
            />

            <FilterGroup title="Trạm tủ">
              {stations.map((s) => (
                <label key={s.id} className="flex cursor-pointer items-center gap-2.5 py-1">
                  <input type="radio" name="station" checked={station.id === s.id} onChange={() => setStation(s.id)} className="size-4 accent-brand-600" />
                  <span className={station.id === s.id ? "font-medium text-ink" : "text-slate-600"}>{s.name}</span>
                </label>
              ))}
              <label className="mt-1 flex cursor-pointer items-center gap-2.5 py-1">
                <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="size-4 accent-brand-600" />
                <span className="text-slate-600">Chỉ hiện đồ còn ở tủ</span>
              </label>
            </FilterGroup>

            <FilterGroup title="Danh mục">
              {categories.map((c) => (
                <label key={c.slug} className="flex cursor-pointer items-center gap-2.5 py-1">
                  <input type="checkbox" checked={cats.includes(c.slug)} onChange={() => setCats(toggle(cats, c.slug))} className="size-4 accent-brand-600" />
                  <span className="text-slate-600">
                    {c.emoji} {c.name}
                  </span>
                </label>
              ))}
            </FilterGroup>

            <FilterGroup title="Phân khúc">
              {TIERS.map((t) => (
                <label key={t} className="flex cursor-pointer items-center gap-2.5 py-1">
                  <input type="checkbox" checked={tiers.includes(t)} onChange={() => setTiers(toggle(tiers, t))} className="size-4 accent-brand-600" />
                  <span className="text-slate-600">{TIER_LABEL[t]}</span>
                </label>
              ))}
            </FilterGroup>
          </div>
        </aside>

        <div className="px-4 pb-8 pt-2 lg:px-0 lg:pt-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              <b className="text-ink">{list.length}</b> món · trạm {station.name}
            </p>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label="Sắp xếp"
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-brand-500"
            >
              {(Object.keys(SORT_LABEL) as Sort[]).map((s) => (
                <option key={s} value={s}>
                  {SORT_LABEL[s]}
                </option>
              ))}
            </select>
          </div>

          {list.length === 0 ? (
            <p className="rounded-2xl bg-slate-100 p-6 text-center text-sm text-slate-500">
              {query.trim() ? `Chưa có món nào khớp “${query.trim()}”. ` : "Không có món nào khớp. "}Thử từ khoá khác hoặc bỏ bớt bộ lọc nhé.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-8">
              {list.map((item) => (
                <ItemCard key={item.id} item={item} availableCount={count(item.id)} />
              ))}
            </div>
          )}

          {comboList.length > 0 ? (
            <section id="combo" className="mt-10 scroll-mt-32">
              <h2 className="text-lg font-semibold lg:text-2xl">Combo tiết kiệm</h2>
              <p className="mb-4 text-sm text-slate-500">Thuê theo bộ rẻ hơn thuê lẻ từng món.</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {comboList.map((c) => (
                  <ComboCard key={c.id} combo={c} className="w-full" />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
        active ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white text-slate-600"
      }`}
    >
      {children}
    </button>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-slate-200 pt-4">
      <legend className="mb-2 font-display font-semibold text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}
