import type { Metadata } from "next";
import { Suspense } from "react";
import { MiniAppHeader } from "@/components/ui/MiniAppHeader";
import { CatalogBrowser } from "@/components/rent/CatalogBrowser";
import { CatalogFromUrl } from "@/components/rent/CatalogFromUrl";

export const metadata: Metadata = { title: "RentNear – Đồ cho thuê" };

export default function BrowsePage() {
  return (
    <>
      <MiniAppHeader title="Đồ cho thuê" backHref="/" hideOnDesktop />
      <Suspense fallback={<CatalogBrowser />}>
        <CatalogFromUrl />
      </Suspense>
    </>
  );
}
