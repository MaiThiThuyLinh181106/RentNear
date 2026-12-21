import { comboFullPrice, combos, formatVND, getItem, MEMBERSHIP, type Item } from "@/data/catalog";

/** Cách tính tiền một đơn thuê (giá thuê, ưu đãi, tiền cọc). Không phụ thuộc trình duyệt. */

export const MAX_DAYS = 7;

export type QuoteInput = {
  itemIds: string[];
  days: number;
  comboId: string | null;
  /** Đơn đầu tiên của người dùng: miễn tiền thuê ngày đầu. */
  firstFree: boolean;
  /** Đang là hội viên. */
  member: boolean;
  /** Số lượt thuê đồ Phổ thông, Trung cấp còn lại trong gói hội viên. */
  memberRentalsLeft: number;
};

export type QuoteLine = {
  item: Item;
  base: number; // giá gốc = giá/ngày × số ngày
  discount: number;
  price: number; // phải trả cho món này
  deposit: number;
  notes: string[];
};

export type Quote = {
  lines: QuoteLine[];
  days: number;
  subtotal: number;
  discountTotal: number;
  rentTotal: number;
  depositTotal: number;
  payTotal: number; // tiền thuê + tiền cọc
  memberRentalsUsed: number;
  usedFirstFree: boolean;
  perks: string[];
};

export function getCombo(id: string | null) {
  return id ? combos.find((c) => c.id === id) : undefined;
}

/** Chia `total` theo tỉ lệ `weights`, làm tròn tới đồng và giữ đúng tổng. */
export function splitTotal(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  let given = 0;
  let acc = 0;
  return weights.map((w, i) => {
    acc += w;
    const upTo = i === weights.length - 1 ? total : Math.round((total * acc) / sum);
    const part = upTo - given;
    given = upTo;
    return part;
  });
}

export function quote(input: QuoteInput): Quote {
  const days = Math.min(MAX_DAYS, Math.max(1, Math.round(input.days)));
  const combo = getCombo(input.comboId);
  let memberLeft = input.member ? input.memberRentalsLeft : 0;
  let memberRentalsUsed = 0;
  const perks = new Set<string>();

  const picked = input.itemIds.map((id) => getItem(id)).filter((i): i is Item => !!i);
  // Combo chỉ áp dụng khi đơn có đủ các món của combo: giá combo và tiền cọc lấy đúng theo bảng deal,
  // chia cho từng món theo tỉ lệ giá thuê (cọc theo tỉ lệ cọc lẻ) để tổng khớp đúng số của combo.
  const comboOn = !!combo && combo.itemIds.every((id) => picked.some((i) => i.id === id)) && picked.length === combo.itemIds.length;
  const comboRent = comboOn ? splitTotal(combo.pricePerDay * days, picked.map((i) => i.pricePerDay)) : [];
  const comboDeposit = comboOn ? splitTotal(combo.deposit, picked.map((i) => i.deposit)) : [];
  const comboOneDay = comboOn ? splitTotal(combo.pricePerDay, picked.map((i) => i.pricePerDay)) : [];

  const lines: QuoteLine[] = [];
  picked.forEach((item, idx) => {
    // Combo rẻ hơn thuê lẻ: giá gốc là giá lẻ, phần chênh hiện thành ưu đãi.
    // Combo không rẻ hơn: giá gốc là chính giá combo, không có ưu đãi combo.
    const comboCheaper = comboOn && combo!.pricePerDay < comboFullPrice(combo!);
    const base = comboOn && !comboCheaper ? comboRent[idx] : item.pricePerDay * days;
    let remaining = base;
    const notes: string[] = [];

    if (comboOn) {
      remaining = comboRent[idx];
      notes.push("Giá combo");
      if (comboCheaper) {
        perks.add(`${combo!.name}: ${formatVND(combo!.pricePerDay)}/ngày thay vì ${formatVND(comboFullPrice(combo!))}`);
      }
    }

    if (input.firstFree) {
      // Miễn tiền thuê ngày đầu cho đơn đầu tiên
      const firstDay = comboOn ? comboOneDay[idx] : Math.round(remaining / days);
      remaining -= firstDay;
      notes.push("Miễn phí ngày đầu");
      perks.add("Lượt thuê đầu tiên: miễn tiền thuê ngày đầu");
    } else if (input.member) {
      if (item.tier !== "cao-cap" && memberLeft > 0) {
        const oneDay = Math.round(remaining / days);
        remaining -= oneDay;
        memberLeft -= 1;
        memberRentalsUsed += 1;
        notes.push("Dùng 1 lượt hội viên");
        perks.add("Hội viên: dùng lượt thuê miễn phí cho đồ Phổ thông, Trung cấp");
      } else if (item.tier === "cao-cap") {
        const off = Math.round(remaining * MEMBERSHIP.premiumDiscount);
        remaining -= off;
        notes.push(`Hội viên -${MEMBERSHIP.premiumDiscount * 100}%`);
        perks.add(`Hội viên: giảm ${MEMBERSHIP.premiumDiscount * 100}% đồ Cao cấp`);
      }
    }

    remaining = Math.max(0, remaining);
    lines.push({ item, base, discount: base - remaining, price: remaining, deposit: comboOn ? comboDeposit[idx] : item.deposit, notes });
  });

  const subtotal = lines.reduce((s, l) => s + l.base, 0);
  const rentTotal = lines.reduce((s, l) => s + l.price, 0);
  const depositTotal = lines.reduce((s, l) => s + l.deposit, 0);

  return {
    lines,
    days,
    subtotal,
    discountTotal: subtotal - rentTotal,
    rentTotal,
    depositTotal,
    payTotal: rentTotal + depositTotal,
    memberRentalsUsed,
    usedFirstFree: input.firstFree && lines.length > 0,
    perks: [...perks],
  };
}
