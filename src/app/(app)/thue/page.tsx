import type { Metadata } from "next";
import { MiniAppHeader } from "@/components/ui/MiniAppHeader";
import { CatalogBrowser } from "@/components/rent/CatalogBrowser";

export const metadata: Metadata = { title: "RentNear – Đồ cho thuê" };

export default function BrowsePage() {
  return (
    <>
      <MiniAppHeader title="Đồ cho thuê" backHref="/" hideOnDesktop />
      <CatalogBrowser />
    </>
  );
}
