import { notFound } from "next/navigation";
import { MiniAppHeader } from "@/components/ui/MiniAppHeader";
import { CatalogBrowser } from "@/components/rent/CatalogBrowser";
import { categories, getCategory } from "@/data/catalog";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({ params }: PageProps<"/c/[slug]">) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  return (
    <>
      <MiniAppHeader title={category.name} backHref="/" hideOnDesktop />
      <CatalogBrowser key={category.slug} initialCategory={category.slug} />
    </>
  );
}
