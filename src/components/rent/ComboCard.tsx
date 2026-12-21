import Link from "next/link";
import { comboFullPrice, comboSaving, formatVND, getItem, type Combo } from "@/data/catalog";
import { ItemPhoto } from "@/components/ui/ItemPhoto";

/** Thẻ combo: ảnh các món, giá combo mỗi ngày so với giá thuê lẻ và tiền cọc. */
export function ComboCard({ combo, className = "w-64 shrink-0" }: { combo: Combo; className?: string }) {
  const comboItems = combo.itemIds.map((id) => getItem(id)!);
  const full = comboFullPrice(combo);
  const saving = comboSaving(combo);
  return (
    <Link
      href={`/combo/${combo.id}`}
      className={`${className} rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 active:scale-[0.98]`}
    >
      <div className="relative flex h-24 gap-0.5 overflow-hidden rounded-xl">
        {comboItems.map((i) => (
          <ItemPhoto key={i.id} item={i} size={240 / comboItems.length} ratio={(240 / comboItems.length) / 96} className="h-full min-w-0 flex-1" />
        ))}
        {saving > 0 ? (
          <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-semibold text-white">
            -{saving.toLocaleString("vi-VN")}%
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-semibold leading-5">{combo.name}</p>
      <p className="text-xs text-slate-500">{combo.tagline}</p>
      <p className="mt-2 text-sm">
        <span className="font-semibold text-brand-600">{formatVND(combo.pricePerDay)}</span>
        <span className="text-xs text-slate-500">/ngày</span>{" "}
        {saving > 0 ? <span className="text-slate-400 line-through">{formatVND(full)}</span> : null}
      </p>
      <p className="text-[11px] text-slate-500">Cọc {formatVND(combo.deposit)}</p>
    </Link>
  );
}
