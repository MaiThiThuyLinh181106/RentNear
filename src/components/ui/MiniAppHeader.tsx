import Link from "next/link";
import { ChevronLeftIcon } from "@/components/ui/Icons";
import { ReminderBell } from "@/components/reminders/ReminderBell";

/**
 * Thanh tiêu đề kiểu Mini App: nút quay lại, tiêu đề, nhãn DEMO và "viên nhộng" điều khiển.
 * Trên máy tính: ẩn đi ở các trang có bố cục rộng riêng (`hideOnDesktop`), còn lại thành thanh tiêu đề sáng
 * trong khung giữa màn hình.
 */
export function MiniAppHeader({ title, backHref, hideOnDesktop = false }: { title: string; backHref?: string; hideOnDesktop?: boolean }) {
  return (
    <header
      className={`sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-white/10 bg-brand-700 px-3 pt-[env(safe-area-inset-top)] text-white lg:static lg:h-16 lg:border-slate-200 lg:bg-white lg:px-5 lg:text-ink ${
        hideOnDesktop ? "lg:hidden" : ""
      }`}
    >
      {backHref ? (
        <Link
          href={backHref}
          aria-label="Quay lại"
          className="-ml-1 flex size-9 items-center justify-center rounded-full hover:bg-white/10 lg:hover:bg-slate-100"
        >
          <ChevronLeftIcon className="size-6" />
        </Link>
      ) : (
        <span className="flex size-8 items-center justify-center rounded-xl bg-white/15 font-display text-sm font-bold lg:hidden" aria-hidden>
          R
        </span>
      )}
      <h1 className="min-w-0 flex-1 truncate text-[17px] font-semibold lg:text-xl">{title}</h1>
      <div className="lg:hidden">
        <ReminderBell variant="dark" />
      </div>
      <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-950 lg:hidden">DEMO</span>
      <div className="flex items-center rounded-full border border-white/30 bg-white/10 text-sm lg:hidden" aria-hidden>
        <span className="px-2.5 py-0.5">•••</span>
        <span className="h-4 w-px bg-white/30" />
        <span className="px-2.5 py-0.5">✕</span>
      </div>
    </header>
  );
}
