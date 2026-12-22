import Link from "next/link";
import { IntroGuide } from "@/components/rent/IntroGuide";
import { CATEGORY_TINT, ItemCard } from "@/components/rent/ItemCard";
import { ComboCard } from "@/components/rent/ComboCard";
import { MiniAppHeader } from "@/components/ui/MiniAppHeader";
import { PromoBanner } from "@/components/rent/PromoBanner";
import { StationHero } from "@/components/station/StationHero";
import { DesktopHero } from "@/components/site/DesktopHero";
import { HowItWorks } from "@/components/site/HowItWorks";
import { categories, combos, items } from "@/data/catalog";

export default function HomePage() {
  const popular = items.filter((i) => i.popular);
  const featuredCombos = combos.filter((_, i) => i % 2 === 0); // 8 combo đủ 4 nhóm cho máy tính

  return (
    <>
      <MiniAppHeader title="RentNear" hideOnDesktop />
      <IntroGuide />

      <main className="flex flex-col gap-6 pb-8 lg:gap-0 lg:pb-0">
        {/* Điện thoại: đầu trang cyan có ô tìm kiếm, 3 bước nổi lên trên */}
        <div className="lg:hidden">
          <StationHero />
          <section className="relative z-10 -mt-14 px-4">
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-3 shadow-lg shadow-brand-900/10 ring-1 ring-slate-100">
              <Step n={1} label="Chọn đồ và thanh toán" />
              <Step n={2} label="Quét QR trên tủ" />
              <Step n={3} label="Lấy đồ trong 5 phút" />
            </div>
          </section>
        </div>

        {/* Máy tính: đầu trang 2 cột với tranh tủ */}
        <DesktopHero />

        {/* Ưu đãi: đổi theo trạng thái demo của người xem */}
        <section className="px-4 lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8 lg:pt-2">
          <PromoBanner />
        </section>

        {/* Danh mục */}
        <section className="px-4 lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8 lg:pt-14">
          <SectionTitle title="Danh mục" href="/thue" linkLabel="Xem tất cả đồ" />
          <div className="grid grid-cols-5 gap-2 lg:hidden">
            {categories.map((c) => (
              <Link key={c.slug} href={`/c/${c.slug}`} className="flex flex-col items-center gap-1 text-center">
                <span className={`flex size-14 items-center justify-center rounded-2xl text-2xl shadow-sm ring-1 ring-black/5 ${CATEGORY_TINT[c.slug]}`} aria-hidden>
                  {c.emoji}
                </span>
                <span className="text-[11px] font-medium leading-tight text-slate-700">{c.name}</span>
              </Link>
            ))}
          </div>
          <div className="hidden grid-cols-5 gap-5 lg:grid">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/c/${c.slug}`}
                className={`group flex flex-col rounded-3xl p-5 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-md ${CATEGORY_TINT[c.slug]}`}
              >
                <span className="text-4xl" aria-hidden>
                  {c.emoji}
                </span>
                <span className="mt-6 font-display text-lg font-semibold leading-tight text-ink">{c.name}</span>
                <span className="mt-1 line-clamp-2 text-sm text-slate-600">{c.description}</span>
                <span className="mt-3 text-sm font-semibold text-brand-800 group-hover:underline">Xem đồ →</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Thuê nhiều nhất */}
        <section className="px-4 lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8 lg:pt-14">
          <SectionTitle title="Được thuê nhiều nhất" href="/thue" linkLabel="Xem tất cả" />
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-4 lg:gap-6">
            {popular.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* Cách thuê (máy tính) */}
        <div className="lg:pt-14">
          <HowItWorks />
        </div>

        {/* Combo */}
        <section id="combo" className="scroll-mt-32 lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8 lg:pt-14">
          <div className="px-4 lg:px-0">
            <SectionTitle title="Combo tiết kiệm" note="Rẻ hơn thuê lẻ" href="/thue#combo" linkLabel={`Xem cả ${combos.length} combo`} />
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 lg:hidden">
            {combos.map((combo) => (
              <ComboCard key={combo.id} combo={combo} />
            ))}
          </div>
          <div className="hidden grid-cols-4 gap-5 lg:grid">
            {featuredCombos.map((combo) => (
              <ComboCard key={combo.id} combo={combo} className="w-full" />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-1 py-1 text-center text-[11px] font-medium leading-tight text-slate-700">
      <span className="flex size-7 items-center justify-center rounded-full bg-brand-100 font-display text-xs font-bold text-brand-800">
        {n}
      </span>
      {label}
    </div>
  );
}

function SectionTitle({ title, note, href, linkLabel }: { title: string; note?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3 lg:mb-6">
      <h2 className="text-[17px] font-semibold text-ink lg:text-3xl lg:font-bold lg:text-brand-900">{title}</h2>
      {note ? <span className="text-xs font-semibold text-brand-700 lg:hidden">{note}</span> : null}
      {href ? (
        <Link href={href} className="hidden text-sm font-semibold text-brand-700 hover:underline lg:inline">
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}
