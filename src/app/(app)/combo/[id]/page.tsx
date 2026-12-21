import { notFound } from "next/navigation";
import Link from "next/link";
import { MiniAppHeader } from "@/components/ui/MiniAppHeader";
import { RentSheet } from "@/components/rent/RentSheet";
import { comboFullPrice, comboSaving, combos, formatVND, getCategory, getItem } from "@/data/catalog";
import { ItemPhoto } from "@/components/ui/ItemPhoto";
import { Breadcrumb } from "@/components/site/Breadcrumb";

export function generateStaticParams() {
  return combos.map((c) => ({ id: c.id }));
}

export default async function ComboPage({ params }: PageProps<"/combo/[id]">) {
  const { id } = await params;
  const combo = combos.find((c) => c.id === id);
  if (!combo) notFound();

  const comboItems = combo.itemIds.map((itemId) => getItem(itemId)!);
  const full = comboFullPrice(combo);
  const price = combo.pricePerDay;
  const deposit = combo.deposit;
  const saving = comboSaving(combo);

  return (
    <>
      <MiniAppHeader title={combo.name} backHref="/" hideOnDesktop />

      <Breadcrumb trail={[{ href: "/thue#combo", label: "Combo" }, { href: `/c/${combo.category}`, label: getCategory(combo.category)!.name }]} current={combo.name} />

      <main className="flex flex-1 flex-col lg:mx-auto lg:grid lg:w-full lg:max-w-6xl lg:flex-none lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-12 lg:px-8">
        <div className={`grid aspect-[4/3] gap-0.5 overflow-hidden bg-white lg:sticky lg:top-32 lg:gap-1 lg:rounded-3xl ${comboItems.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}>
          {comboItems.map((i) => (
            <ItemPhoto key={i.id} item={i} size={640 / comboItems.length} ratio={(4 / 3) / comboItems.length} eager className="size-full" />
          ))}
        </div>

        <div className="flex flex-1 flex-col lg:gap-4">
        <section className="flex flex-col gap-1 bg-white p-4 lg:p-0">
          <p className="text-xs text-gray-500">
            Combo {getCategory(combo.category)?.name.toLowerCase()}
            {saving > 0 ? ` · rẻ hơn thuê lẻ ${saving.toLocaleString("vi-VN")}%` : ""}
          </p>
          <h2 className="text-lg font-semibold lg:text-4xl lg:font-bold lg:text-brand-900">{combo.name}</h2>
          <p className="text-sm text-gray-600">{combo.tagline}</p>
          <p className="mt-1 text-xl font-bold text-brand-600 lg:mt-2 lg:text-3xl">
            {formatVND(price)}
            <span className="text-sm font-normal text-gray-500"> / ngày</span>{" "}
            {saving > 0 ? <span className="text-sm font-normal text-gray-400 line-through">{formatVND(full)}</span> : null}
          </p>
          <p className="text-sm text-gray-600">Đặt cọc cả combo {formatVND(deposit)} · hoàn tự động khi trả đồ</p>
        </section>

        <div className="order-last border-t border-gray-200 bg-white p-3 max-lg:sticky max-lg:bottom-[57px] max-lg:mt-auto lg:order-none lg:border-0 lg:p-0 lg:pt-2">
          <RentSheet itemIds={combo.itemIds} comboId={combo.id} />
        </div>

        <section className="mt-2 bg-white p-4 lg:mt-0 lg:rounded-2xl lg:bg-slate-50 lg:p-5">
          <h3 className="mb-2 font-semibold">Gồm {comboItems.length} món</h3>
          <ul className="divide-y divide-gray-100">
            {comboItems.map((i) => (
              <li key={i.id}>
                <Link href={`/item/${i.id}`} className="flex items-center gap-3 py-3">
                  <ItemPhoto item={i} size={48} className="size-12 shrink-0 rounded-xl" />
                  <span className="flex-1 text-sm font-medium">{i.name}</span>
                  <span className="text-sm text-gray-500">{formatVND(i.pricePerDay)}/ngày</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        </div>
      </main>
    </>
  );
}
