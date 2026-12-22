"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { formatVND } from "@/data/catalog";
import { searchItems } from "@/lib/search";
import { ItemPhoto } from "@/components/ui/ItemPhoto";

/**
 * Ô tìm đồ theo tên, không cần gõ dấu. Đang gõ thì hiện tối đa 6 món khớp; bấm Enter mở trang
 * Đồ cho thuê với từ khoá đó.
 */
export function SearchBox({ className = "", placeholder = "Bạn cần thuê gì? Ví dụ: may chieu" }: { className?: string; placeholder?: string }) {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = searchItems(q);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/thue?q=${encodeURIComponent(q.trim())}` : "/thue");
  }

  return (
    <form role="search" onSubmit={submit} className={`relative ${className}`}>
      <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        aria-label="Tìm đồ cho thuê"
        aria-controls={listId}
        autoComplete="off"
        className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
      />
      {open && q.trim() ? (
        <div id={listId} className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-white text-ink shadow-xl ring-1 ring-slate-200">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">Chưa có món nào khớp “{q.trim()}”.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {results.map((item) => (
                <li key={item.id}>
                  <Link href={`/item/${item.id}`} className="flex items-center gap-3 px-3 py-2 hover:bg-brand-50" onClick={() => setOpen(false)}>
                    <ItemPhoto item={item} size={40} className="size-10 shrink-0 rounded-lg" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-brand-700">{formatVND(item.pricePerDay)}/ngày</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <button type="submit" className="block w-full border-t border-slate-100 px-4 py-2.5 text-left text-sm font-semibold text-brand-700 hover:bg-brand-50">
            Xem tất cả kết quả cho “{q.trim()}” →
          </button>
        </div>
      ) : null}
    </form>
  );
}
