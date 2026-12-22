"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createPortal } from "react-dom";
import { formatVND } from "@/data/catalog";
import { available, DAY, formatTime, quoteFor, RESERVE, setDraft, useDemo, useHydrated } from "@/lib/stores/demo-store";
import { MAX_DAYS } from "@/lib/pricing";
import { ItemPhoto } from "@/components/ui/ItemPhoto";

/** Ngày dạng YYYY-MM-DD theo giờ máy, dùng cho ô chọn ngày. */
function dateInput(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function startOf(date: string, hour: number) {
  return new Date(`${date}T${String(hour).padStart(2, "0")}:00:00`).getTime();
}

/** Thứ Bảy gần nhất sau hôm nay, để giữ đồ cho cuối tuần. */
function nextSaturday(now: number) {
  const d = new Date(now);
  const add = ((6 - d.getDay() + 7) % 7) || 7;
  return now + add * DAY;
}

/**
 * Nút "Thuê ngay" + bảng chọn nhận ngay hay đặt trước, số ngày và xem giá (bước 1 của quy trình thuê).
 * Dùng cho trang chi tiết món đồ và trang combo.
 */
export function RentSheet({ itemIds, comboId = null }: { itemIds: string[]; comboId?: string | null }) {
  const router = useRouter();
  const state = useDemo();
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState(1);
  const [now, setNow] = useState(0);
  const [mode, setMode] = useState<"now" | "later">("now");
  const [date, setDate] = useState("");
  const [hour, setHour] = useState(RESERVE.hours[0]);

  const soldOut = hydrated ? itemIds.filter((id) => available(state, id) < 1) : [];
  const q = open ? quoteFor(state, { itemIds, days, comboId }, now) : null;

  // Giờ nhận còn chọn được trong ngày đã chọn (hôm nay thì phải sau lúc này ít nhất 1 tiếng).
  const hours = date ? RESERVE.hours.filter((h) => startOf(date, h) > now + 3_600_000) : [];
  const startAt = mode === "later" && hours.length ? startOf(date, hours.includes(hour) ? hour : hours[0]) : null;
  const from = startAt ?? now;
  const full = open
    ? itemIds.filter((id, i) => available(state, id, state.stationId, from, from + days * DAY) < itemIds.slice(0, i + 1).filter((x) => x === id).length)
    : [];
  const blocked = (mode === "later" && !startAt) || full.length > 0;

  function openSheet() {
    const t = Date.now();
    setNow(t);
    setDate(dateInput(nextSaturday(t)));
    setMode(soldOut.length > 0 ? "later" : "now");
    setOpen(true);
  }

  function next() {
    if (blocked) return;
    setDraft({ itemIds, days, comboId, startAt });
    router.push("/checkout");
  }

  return (
    <>
      <button
        type="button"
        onClick={openSheet}
        className="w-full rounded-full bg-brand-600 py-3 font-semibold text-white active:bg-brand-700"
      >
        {soldOut.length > 0 ? "Đang hết, đặt trước ngày khác" : comboId ? "Thuê combo" : "Thuê ngay"}
      </button>

      {open && q
        ? createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 lg:items-center" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-label="Đặt thuê"
            className="animate-slide-up w-full max-w-[430px] rounded-t-3xl bg-white lg:max-w-lg lg:rounded-3xl lg:shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-gray-200" />
            <h2 className="text-lg font-semibold">Đặt thuê</h2>

            <div role="radiogroup" aria-label="Khi nào nhận đồ" className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-gray-100 p-1 text-sm">
              {(
                [
                  ["now", "Nhận ngay"],
                  ["later", "Đặt trước"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => setMode(m)}
                  className={`rounded-full py-2 font-medium ${mode === m ? "bg-white text-brand-700 shadow-sm" : "text-gray-500"}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {mode === "later" ? (
              <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                <label className="text-xs text-gray-500">
                  Ngày nhận đồ
                  <input
                    type="date"
                    value={date}
                    min={dateInput(now)}
                    max={dateInput(now + RESERVE.maxDaysAhead * DAY)}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                </label>
                <label className="text-xs text-gray-500">
                  Giờ nhận
                  <select
                    value={hours.includes(hour) ? hour : (hours[0] ?? "")}
                    onChange={(e) => setHour(Number(e.target.value))}
                    disabled={hours.length === 0}
                    className="mt-1 block w-full rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  >
                    {hours.map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, "0")}:00
                      </option>
                    ))}
                  </select>
                </label>
                <p className="col-span-2 text-xs text-gray-500">
                  {startAt
                    ? `Đồ được giữ trong tủ từ ${formatTime(startAt)} đến ${formatTime(startAt + days * DAY)}. Hủy trước giờ nhận được hoàn toàn bộ tiền.`
                    : `Hãy chọn một ngày trong ${RESERVE.maxDaysAhead} ngày tới, giờ nhận từ 8:00 đến 20:00.`}
                </p>
              </div>
            ) : null}

            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="font-medium">Số ngày thuê</p>
                <p className="text-xs text-gray-500">{mode === "later" ? "Tính từ giờ nhận đã chọn" : "Tính từ lúc bạn lấy đồ ở tủ"}</p>
              </div>
              <div className="flex items-center gap-3">
                <StepButton label="Bớt 1 ngày" disabled={days <= 1} onClick={() => setDays((d) => d - 1)}>
                  −
                </StepButton>
                <span className="w-6 text-center text-lg font-semibold">{days}</span>
                <StepButton label="Thêm 1 ngày" disabled={days >= MAX_DAYS} onClick={() => setDays((d) => d + 1)}>
                  +
                </StepButton>
              </div>
            </div>

            <ul className="mt-4 divide-y divide-gray-100 rounded-2xl bg-gray-50 px-3">
              {q.lines.map((line) => (
                <li key={line.item.id} className="flex items-center gap-3 py-3">
                  <ItemPhoto item={line.item} size={44} className="size-11 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{line.item.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatVND(line.item.pricePerDay)} × {days} ngày
                      {line.notes.length ? ` · ${line.notes.join(" · ")}` : ""}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold">{formatVND(line.price)}</p>
                    {line.discount > 0 ? <p className="text-xs text-gray-400 line-through">{formatVND(line.base)}</p> : null}
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1 text-sm">
              <Row label="Tiền thuê" value={formatVND(q.rentTotal)} />
              <Row label="Tiền cọc (hoàn khi trả đồ)" value={formatVND(q.depositTotal)} />
              <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-semibold">
                <dt>Thanh toán</dt>
                <dd className="text-brand-600">{formatVND(q.payTotal)}</dd>
              </div>
            </dl>

            {q.perks.length ? (
              <ul className="mt-3 space-y-1 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                {q.perks.map((p) => (
                  <li key={p}>🎁 {p}</li>
                ))}
              </ul>
            ) : null}

            {full.length > 0 ? (
              <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
                {[...new Set(full)].map((id) => q.lines.find((l) => l.item.id === id)?.item.name).join(", ")}{" "}
                {mode === "later" ? "đã kín lịch trong những ngày này. Hãy đổi ngày hoặc bớt số ngày." : soldOut.length > 0 ? "đang hết tại trạm. Bạn có thể chọn Đặt trước cho ngày khác." : "đã được đặt trước trong những ngày tới. Hãy bớt số ngày thuê."}
              </p>
            ) : null}

            <button
              type="button"
              onClick={next}
              disabled={blocked}
              className="mt-5 w-full rounded-full bg-brand-600 py-3 font-semibold text-white active:bg-brand-700 disabled:bg-gray-300"
            >
              {mode === "later" ? "Tiếp tục đặt trước" : "Tiếp tục thanh toán"}
            </button>
          </div>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}

function StepButton({
  children,
  label,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-full border border-gray-300 text-xl leading-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-600">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
