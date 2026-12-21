import { notFound } from "next/navigation";
import { MiniAppHeader } from "@/components/ui/MiniAppHeader";
import { RentSheet } from "@/components/rent/RentSheet";
import { formatVND, getCategory, getItem, items, MEMBERSHIP, rentalsToBreakEven, TIER_LABEL } from "@/data/catalog";
import { ItemPhoto } from "@/components/ui/ItemPhoto";
import { CATEGORY_TINT, ItemCard } from "@/components/rent/ItemCard";
import { Breadcrumb } from "@/components/site/Breadcrumb";

export function generateStaticParams() {
  return items.map((i) => ({ id: i.id }));
}

export default async function ItemPage({ params }: PageProps<"/item/[id]">) {
  const { id } = await params;
  const item = getItem(id);
  if (!item) notFound();

  const category = getCategory(item.category)!;
  const breakEven = rentalsToBreakEven(item);
  const related = items.filter((i) => i.category === item.category && i.id !== item.id).slice(0, 4);

  return (
    <>
      <MiniAppHeader title={item.name} backHref={`/c/${category.slug}`} hideOnDesktop />

      <Breadcrumb trail={[{ href: "/thue", label: "Đồ cho thuê" }, { href: `/c/${category.slug}`, label: category.name }]} current={item.name} />

      <main className="flex flex-1 flex-col lg:mx-auto lg:grid lg:w-full lg:max-w-6xl lg:flex-none lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-12 lg:px-8 lg:pb-4">
        <div className={`relative aspect-[4/3] overflow-hidden ${CATEGORY_TINT[item.category]} lg:sticky lg:top-32 lg:rounded-3xl lg:ring-1 lg:ring-black/5`}>
          <ItemPhoto item={item} size={640} ratio={4 / 3} eager className="size-full" />
          <span className="absolute bottom-2 right-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] text-white">
            Ảnh minh hoạ · {item.photo.by} / Unsplash
          </span>
        </div>

        <div className="flex flex-1 flex-col lg:gap-4">
        <section className="flex flex-col gap-1 bg-white p-4 lg:p-0">
          <p className="text-xs text-gray-500">
            {category.emoji} {category.name}
          </p>
          <h2 className="text-lg font-semibold lg:text-4xl lg:font-bold lg:text-brand-900">{item.name}</h2>
          <p className="text-xl font-bold text-brand-600 lg:mt-2 lg:text-3xl">
            {formatVND(item.pricePerDay)}
            <span className="text-sm font-normal text-gray-500"> / ngày</span>
          </p>
          <p className="text-sm text-gray-600">
            Đặt cọc {formatVND(item.deposit)} ({TIER_LABEL[item.tier]}) · hoàn tự động khi trả đồ
          </p>
          <p className="text-sm text-gray-600">
            Còn {item.stock} chiếc tại trạm · ngăn cỡ {item.lockerSize}
          </p>
        </section>

        <div className="order-last border-t border-gray-200 bg-white p-3 max-lg:sticky max-lg:bottom-[57px] max-lg:mt-auto lg:order-none lg:border-0 lg:p-0 lg:pt-2">
          <RentSheet itemIds={[item.id]} />
        </div>

        <section className="mt-2 bg-white p-4 lg:mt-0 lg:rounded-2xl lg:bg-slate-50 lg:p-5">
          <h3 className="mb-2 font-semibold">Mô tả</h3>
          <p className="text-sm text-gray-700">{item.description}</p>
          <p className="mt-2 text-xs text-gray-500">✅ Đã vệ sinh – khử khuẩn và niêm phong sau mỗi lượt thuê.</p>
        </section>

        {/* So sánh Thuê vs Mua (báo cáo mục 3.4) */}
        <section className="mt-2 bg-white p-4 lg:mt-0 lg:rounded-2xl lg:bg-slate-50 lg:p-5">
          <h3 className="mb-3 font-semibold">Thuê hay mua?</h3>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-brand-50 p-3">
              <p className="text-xs text-gray-600">Thuê 1 ngày</p>
              <p className="font-bold text-brand-700">{formatVND(item.pricePerDay)}</p>
            </div>
            <div className="rounded-xl bg-gray-100 p-3">
              <p className="text-xs text-gray-600">Mua mới</p>
              <p className="font-bold text-gray-800">{formatVND(item.retailPrice)}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-gray-700">
            Phải thuê <b>{breakEven} lần</b> mới bằng tiền mua, chưa kể chỗ cất trong nhà.
          </p>
          {item.tier === "cao-cap" ? (
            <p className="mt-2 text-xs text-amber-800">
              Hội viên được giảm {MEMBERSHIP.premiumDiscount * 100}% cho đồ Cao cấp.
            </p>
          ) : (
            <p className="mt-2 text-xs text-gray-500">Đồ {TIER_LABEL[item.tier]}: dùng lượt thuê trong gói Hội viên.</p>
          )}
        </section>
        </div>
      </main>

      {related.length > 0 ? (
        <section className="mx-auto hidden w-full max-w-6xl px-8 pt-14 lg:block">
          <h2 className="mb-6 text-2xl font-bold text-brand-900">Cùng nhóm {category.name.toLowerCase()}</h2>
          <div className="grid grid-cols-4 gap-6">
            {related.map((r) => (
              <ItemCard key={r.id} item={r} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
