"use client";

import { usePathname } from "next/navigation";

/** Trang đã có bố cục riêng cho máy tính, được trải rộng. */
const WIDE = [/^\/$/, /^\/thue/, /^\/c\//, /^\/item\//, /^\/combo\//, /^\/tram$/];

/**
 * Trên điện thoại: nội dung chiếm hết khung. Trên máy tính: trang rộng tự chia cột,
 * các trang còn lại (đơn thuê, ví, thanh toán, tài khoản…) nằm trong một khung giữa màn hình.
 */
export function ContentFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const wide = WIDE.some((r) => r.test(pathname));
  return (
    <div
      className={
        wide
          ? "flex flex-1 flex-col"
          : "flex flex-1 flex-col lg:mx-auto lg:my-10 lg:w-full lg:max-w-xl lg:flex-none lg:overflow-hidden lg:rounded-3xl lg:bg-slate-50 lg:shadow-sm lg:ring-1 lg:ring-slate-200"
      }
    >
      {children}
    </div>
  );
}
