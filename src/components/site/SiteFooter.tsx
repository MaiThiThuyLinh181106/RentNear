import Link from "next/link";
import { categories, stations } from "@/data/catalog";

/** Chân trang cho màn hình máy tính. */
export function SiteFooter() {
  return (
    <footer className="mt-16 hidden bg-brand-900 text-sm text-white/75 lg:block">
      <div className="mx-auto grid max-w-6xl grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 px-8 py-12">
        <div>
          <p className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-white font-display text-base font-bold text-brand-800">R</span>
            <span className="font-display text-xl font-bold text-white">RentNear</span>
          </p>
          <p className="mt-3 max-w-xs leading-relaxed">
            Trạm thuê đồ tiện ích bằng tủ thông minh đặt ngay trong chung cư. Cần là có, dùng xong trả lại, không phải mua.
          </p>
        </div>
        <FooterCol title="Đồ cho thuê" links={categories.map((c) => ({ href: `/c/${c.slug}`, label: c.name }))} />
        <FooterCol title="Trạm tủ tại Hà Nội" links={stations.map((s) => ({ href: "/tram", label: s.name }))} />
        <FooterCol
          title="Hỗ trợ"
          links={[
            { href: "/#cach-thue", label: "Cách thuê 3 bước" },
            { href: "/chinh-sach", label: "Chính sách cọc, hỏng, mất đồ" },
            { href: "/account", label: "Gói hội viên" },
            { href: "/orders", label: "Đơn thuê của bạn" },
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-8 py-4 text-xs text-white/55">
          Bản demo cho tiểu luận Kỹ năng khởi nghiệp. Thanh toán, ví và tin nhắn đều là giả lập; ảnh minh hoạ từ Unsplash.
        </p>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="mb-3 font-display font-semibold text-white">{title}</p>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
