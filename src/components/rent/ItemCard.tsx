import Link from "next/link";
import { formatVND, type CategorySlug, type Item } from "@/data/catalog";
import { ItemPhoto } from "@/components/ui/ItemPhoto";

/** Nền màu nhạt riêng cho từng nhóm đồ (ô danh mục, khung ảnh). */
export const CATEGORY_TINT: Record<CategorySlug, string> = {
  "nha-cua": "bg-sky-100",
  "da-ngoai": "bg-lime-100",
  "su-kien": "bg-rose-100",
  "giai-tri": "bg-violet-100",
  "am-thuc": "bg-amber-100",
};

/**
 * Thẻ món đồ: ảnh lớn bo góc trên nền màu nhạt của nhóm, tên, giá mỗi ngày và tiền cọc.
 * `availableCount` (nếu có) hiện tình trạng còn đồ ở trạm đang chọn.
 */
export function ItemCard({ item, availableCount }: { item: Item; availableCount?: number }) {
  return (
    <Link href={`/item/${item.id}`} className="group flex flex-col active:scale-[0.98] lg:active:scale-100">
      <div className={`relative aspect-[5/4] overflow-hidden rounded-2xl ${CATEGORY_TINT[item.category]} shadow-sm ring-1 ring-black/5`}>
        <ItemPhoto item={item} size={260} ratio={5 / 4} className="size-full transition duration-300 group-hover:scale-105" />
        {item.tier === "cao-cap" ? (
          <span className="absolute left-2 top-2 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-semibold text-amber-950 shadow-sm">Cao cấp</span>
        ) : null}
        {availableCount !== undefined ? (
          <span
            className={`absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm ${
              availableCount > 0 ? "bg-white/95 text-emerald-700" : "bg-slate-900/70 text-white"
            }`}
          >
            {availableCount > 0 ? `● Còn ${availableCount} ở tủ` : "Đang được thuê"}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-0.5 pt-2.5">
        <p className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-ink group-hover:text-brand-800 lg:text-[15px]">{item.name}</p>
        <p className="mt-1 text-[15px] font-bold text-brand-700">
          {formatVND(item.pricePerDay)}
          <span className="text-xs font-normal text-slate-500"> /ngày</span>
        </p>
        <p className="text-[11px] text-slate-500">Cọc {formatVND(item.deposit)}</p>
      </div>
    </Link>
  );
}
