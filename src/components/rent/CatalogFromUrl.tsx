"use client";

import { useSearchParams } from "next/navigation";
import { CatalogBrowser } from "@/components/rent/CatalogBrowser";

/** Trang Đồ cho thuê đọc từ khoá từ địa chỉ (/thue?q=...), tìm lại khi từ khoá đổi. */
export function CatalogFromUrl() {
  const q = useSearchParams().get("q") ?? "";
  return <CatalogBrowser key={q} initialQuery={q} />;
}
