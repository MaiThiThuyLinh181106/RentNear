/**
 * Chính sách cọc, hỏng và mất đồ của RentNear. Không phụ thuộc trình duyệt.
 *
 * - Cọc theo phân khúc giá mua mới: Phổ thông dưới 1 triệu 0–20%, Trung cấp 1 đến dưới 2 triệu 30%, Cao cấp từ 2 triệu 70%.
 *   Tiền cọc = giá mua mới × tỷ lệ cọc. Combo tính theo tổng giá mua mới của các món.
 * - Món có giá trị trên 1 triệu: khách chụp CCCD (một lần cho mỗi tài khoản) trước khi thuê.
 * - Tài khoản mới chỉ thuê 1 món một lúc, cho tới khi trả đúng hạn đơn đầu tiên.
 * - Trả đồ là hoàn cọc ngay. Trễ hạn tính phí theo ngày, trừ vào cọc lúc trả.
 * - Hỏng đồ: nhân viên chấm mức ở tab Bảo trì, khách được liên hệ để bồi thường sau.
 * - Quá hạn 3 ngày: coi như mất, giữ toàn bộ cọc, thu phần chênh đến giá trị món và khoá tài khoản.
 * - Gói bảo vệ 5.000–10.000đ mỗi món mỗi lượt: miễn phí khi hỏng nhẹ.
 * - Quỹ dự phòng 4% doanh thu bù đồ hỏng, mất không thu được.
 */

const DAY = 86_400_000;
const HOUR = 3_600_000;

type Valued = { retailPrice: number; pricePerDay: number; tier: "pho-thong" | "trung-cap" | "cao-cap" };

export const POLICY = {
  /** Món có giá trị trên mức này cần xác minh CCCD. */
  idCheckOver: 1_000_000,
  /** Số món tối đa đang thuê cùng lúc của tài khoản mới. */
  newAccountMaxItems: 1,
  /** Được trễ tối đa 1 giờ mà không tính phí. */
  lateGraceHours: 1,
  /** Phí trễ mỗi ngày = 100% giá thuê 1 ngày của món. */
  lateFeeRate: 1,
  /** Quá hạn từ số ngày này thì coi như mất. */
  lostAfterDays: 3,
  /** Các mức trừ cọc khi hỏng nhẹ. */
  lightRates: [0.1, 0.2, 0.3],
  /** Gói bảo vệ mỗi món mỗi lượt thuê: 5.000đ cho món dưới 2 triệu, 10.000đ cho món Cao cấp. */
  protection: { "pho-thong": 5_000, "trung-cap": 5_000, "cao-cap": 10_000 } as Record<Valued["tier"], number>,
  /** Quỹ dự phòng hỏng, mất: phần trăm doanh thu. */
  reserveRate: 0.04,
};

/** Chính sách đặt cọc theo phân khúc (giá mua mới). Phổ thông ghi 0–20%, các món trong bảng giá đều cọc 20%. */
export const DEPOSIT_TIERS = [
  { tier: "pho-thong", name: "Phổ thông", upTo: 1_000_000, rate: 0.2, rateLabel: "0–20%", label: "Dưới 1 triệu đồng" },
  { tier: "trung-cap", name: "Trung cấp", upTo: 2_000_000, rate: 0.3, rateLabel: "30%", label: "Từ 1 triệu đến dưới 2 triệu đồng" },
  { tier: "cao-cap", name: "Cao cấp", upTo: Infinity, rate: 0.7, rateLabel: "70%", label: "Từ 2 triệu đồng trở lên" },
] as const;

/** Phân khúc cọc của một món hoặc combo theo giá mua mới. */
export function depositTier(retailPrice: number) {
  return DEPOSIT_TIERS.find((t) => retailPrice < t.upTo) ?? DEPOSIT_TIERS[DEPOSIT_TIERS.length - 1];
}

/** Tiền cọc = giá mua mới × tỷ lệ cọc của phân khúc. */
export function depositFor(retailPrice: number) {
  return Math.round(retailPrice * depositTier(retailPrice).rate);
}

export function needsIdCheck(item: Pick<Valued, "retailPrice">) {
  return item.retailPrice > POLICY.idCheckOver;
}

export function protectionFee(item: Pick<Valued, "tier">) {
  return POLICY.protection[item.tier];
}

/** Số ngày trễ (ngày bắt đầu tính là 1 ngày), sau 1 giờ ân hạn. */
export function lateDays(dueAt: number | null, at: number | null) {
  if (dueAt === null || at === null) return 0;
  const over = at - dueAt - POLICY.lateGraceHours * HOUR;
  return over > 0 ? Math.ceil(over / DAY) : 0;
}

/** Phí trễ hạn của cả đơn, không vượt quá tiền cọc của đơn. */
export function lateFee(days: number, items: Pick<Valued, "pricePerDay">[], depositTotal: number) {
  if (days <= 0) return 0;
  const perDay = items.reduce((n, i) => n + i.pricePerDay, 0) * POLICY.lateFeeRate;
  return Math.min(depositTotal, perDay * days);
}

/** Đã quá hạn đủ lâu để coi như mất. */
export function isLost(dueAt: number | null, now: number) {
  return dueAt !== null && now - dueAt >= POLICY.lostAfterDays * DAY;
}

export type DamageLevel = "normal" | "light" | "heavy";

export const DAMAGE_LEVELS: { level: DamageLevel; label: string; fee: string; example: string }[] = [
  { level: "normal", label: "Hao mòn bình thường", fee: "Miễn phí", example: "Trầy nhẹ do dùng, bụi bẩn thông thường" },
  { level: "light", label: "Hỏng nhẹ", fee: "10% đến 30% tiền cọc", example: "Mất phụ kiện nhỏ, móp, rách nhẹ, cần vệ sinh sâu" },
  {
    level: "heavy",
    label: "Hỏng nặng, không dùng được",
    fee: "Tối đa bằng giá trị món",
    example: "Vỡ, cháy, vào nước, mất bộ phận chính",
  },
];
