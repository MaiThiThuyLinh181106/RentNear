/**
 * Nhắc việc cho khách: sắp đến hạn trả, quá hạn, sắp tới giờ nhận đồ đặt trước, đồ đang chờ ở tủ,
 * khoản bồi thường chưa trả. Tiểu luận nhắc qua Zalo OA; trên web hiện ở chuông thông báo,
 * thông báo nổi trong trang và (nếu khách bật) thông báo của trình duyệt.
 */

import { getItem, getStation } from "@/data/catalog";
import { DAY, formatTime, isReserved, lateFeeAt, orderStationId, unpaidClaims, type DemoState, type Order } from "@/lib/stores/demo-store";
import { POLICY } from "@/data/policy";

export type ReminderTone = "info" | "warn" | "danger";

export type Reminder = {
  /** Đổi khi nội dung đổi (ví dụ gia hạn có hạn mới), để nhắc lại một lần. */
  id: string;
  tone: ReminderTone;
  title: string;
  text: string;
  href: string;
  /** Thời điểm sự việc (hạn trả, giờ nhận) để sắp xếp. */
  at: number;
};

/** Báo trước hạn trả bao lâu. */
export const DUE_SOON = 24 * 3_600_000;

function names(o: Order) {
  return o.lines.map((l) => getItem(l.itemId)?.name ?? "Món đồ").join(", ");
}

export function remindersFor(s: DemoState, now: number): Reminder[] {
  const out: Reminder[] = [];
  for (const o of s.orders) {
    const station = getStation(orderStationId(o)).name;
    if (o.status === "picked_up" && o.dueAt) {
      const late = lateFeeAt(o, now);
      if (late.days > 0) {
        out.push({
          id: `${o.id}:late:${late.days}`,
          tone: "danger",
          title: `Đơn ${o.code} đã quá hạn trả`,
          text: `${names(o)} quá hạn từ ${formatTime(o.dueAt)}. Phí trễ tạm tính ${late.fee.toLocaleString("vi-VN")}đ, trừ vào cọc. Quá ${POLICY.lostAfterDays} ngày sẽ bị coi như mất đồ.`,
          href: "/orders",
          at: o.dueAt,
        });
      } else if (o.dueAt - now <= DUE_SOON) {
        out.push({
          id: `${o.id}:due:${o.dueAt}`,
          tone: "warn",
          title: `Sắp đến hạn trả đơn ${o.code}`,
          text: `Trả ${names(o)} vào tủ trạm ${station} trước ${formatTime(o.dueAt)} để được hoàn cọc ngay. Cần dùng thêm thì bấm Gia hạn.`,
          href: "/orders",
          at: o.dueAt,
        });
      }
    } else if (o.status === "paid" && isReserved(o, now) && o.startAt && o.startAt - now <= DUE_SOON) {
      out.push({
        id: `${o.id}:start:${o.startAt}`,
        tone: "info",
        title: `Sắp tới giờ nhận đồ đặt trước`,
        text: `Đơn ${o.code}: ${names(o)} được giữ ở trạm ${station} từ ${formatTime(o.startAt)}. Tới giờ, quét QR trên tủ để lấy đồ.`,
        href: "/orders",
        at: o.startAt,
      });
    } else if (o.status === "paid" && !isReserved(o, now)) {
      out.push({
        id: `${o.id}:ready`,
        tone: "info",
        title: `Đồ của đơn ${o.code} đang chờ ở tủ`,
        text: `${names(o)} đã sẵn ở ngăn #${o.lines.map((l) => l.lockerId).join(", #")}, trạm ${station}. Quét QR trên tủ để lấy đồ.`,
        href: "/orders",
        at: o.startAt ?? o.createdAt,
      });
    }
  }
  const claims = unpaidClaims(s);
  if (claims.length) {
    const total = claims.reduce((n, c) => n + c.amount, 0);
    out.push({
      id: `claims:${claims.map((c) => c.id).join(",")}`,
      tone: "danger",
      title: "Có khoản bồi thường chờ thanh toán",
      text: `Tổng ${total.toLocaleString("vi-VN")}đ cho ${claims.length} khoản. ${s.lockedAt ? "Tài khoản đang tạm khoá, thanh toán xong sẽ mở lại." : "Xem chi tiết ở mục Đơn thuê."}`,
      href: "/orders",
      at: claims[0].createdAt,
    });
  }
  const rank: Record<ReminderTone, number> = { danger: 0, warn: 1, info: 2 };
  return out.sort((a, b) => rank[a.tone] - rank[b.tone] || a.at - b.at);
}

/** Nhắc nào gửi thông báo nổi: chỉ việc cần làm sớm, không gửi lại "đồ đang chờ" quá 1 ngày. */
export function shouldPop(r: Reminder, now: number) {
  return r.tone !== "info" || now - r.at < DAY;
}
