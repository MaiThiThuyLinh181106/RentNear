import Link from "next/link";

/** Đường dẫn "Đồ cho thuê / Danh mục / Món" ở đầu trang chi tiết, chỉ hiện trên máy tính. */
export function Breadcrumb({ trail, current }: { trail: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="Đường dẫn" className="mx-auto hidden w-full max-w-6xl px-8 pb-6 pt-8 text-sm text-slate-500 lg:block">
      {trail.map((t) => (
        <span key={t.href}>
          <Link href={t.href} className="hover:text-brand-700 hover:underline">
            {t.label}
          </Link>
          <span className="mx-2 text-slate-300">/</span>
        </span>
      ))}
      <span className="text-ink">{current}</span>
    </nav>
  );
}
