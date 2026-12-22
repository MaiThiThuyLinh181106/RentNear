import { categories, items, type Item } from "@/data/catalog";

/** Bỏ dấu tiếng Việt và viết thường, để "may chieu" tìm ra "Máy chiếu". */
export function fold(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

/** Món khớp với từ khoá: mọi từ đều có trong tên, mô tả hoặc tên nhóm (không phân biệt dấu). */
export function matchItem(item: Item, query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const category = categories.find((c) => c.slug === item.category)?.name ?? "";
  const hay = fold(`${item.name} ${item.description} ${category}`);
  return words.every((w) => hay.includes(w));
}

/** Gợi ý nhanh khi đang gõ: món có tên khớp được xếp trước món chỉ khớp mô tả. */
export function searchItems(query: string, limit = 6) {
  const q = fold(query);
  if (!q) return [];
  return items
    .filter((i) => matchItem(i, query))
    .sort((a, b) => Number(fold(b.name).includes(q)) - Number(fold(a.name).includes(q)))
    .slice(0, limit);
}
