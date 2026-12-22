"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { formatVND } from "@/data/catalog";
import {
  DAY,
  extendOrder,
  extendQuote,
  EXTEND,
  formatTime,
  maxExtendDays,
  METHOD_LABEL,
  useDemo,
  type Order,
  type PayMethod,
} from "@/lib/stores/demo-store";

const METHODS: PayMethod[] = ["zalopay", "momo", "wallet"];

/** Gia hạn đơn đang thuê: chọn thêm số ngày, xem giá và thanh toán (giả lập). */
export function ExtendSheet({ order, now, onClose }: { order: Order; now: number; onClose: () => void }) {
  const state = useDemo();
  const max = maxExtendDays(state, order, now);
  const [extra, setExtra] = useState(1);
  const [method, setMethod] = useState<PayMethod>(order.method);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ days: number; due: number } | null>(null);

  const days = Math.min(extra, Math.max(1, max));
  const q = extendQuote(state, order, days, now);
  const newDue = (order.dueAt ?? now) + days * DAY;

  function pay() {
    setError(null);
    const result = extendOrder(order.id, days, method);
    if (result.ok) setDone({ days, due: newDue });
    else setError(result.error ?? "Chưa gia hạn được, hãy thử lại.");
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 lg:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-label="Gia hạn thuê"
        className="animate-slide-up w-full max-w-[430px] rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:max-w-lg lg:rounded-3xl lg:shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-gray-200" />
        {done ? (
          <div className="text-center">
            <p className="text-4xl" aria-hidden>
              ✅
            </p>
            <p className="mt-2 text-lg font-semibold">Đã gia hạn {done.days} ngày</p>
            <p className="mt-1 text-sm text-gray-600">
              Hạn trả mới của đơn {order.code} là <b>{formatTime(done.due)}</b>.
            </p>
            <button type="button" onClick={onClose} className="mt-5 w-full rounded-full bg-brand-600 py-3 font-semibold text-white">
              Xong
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-semibold">Gia hạn thuê · đơn {order.code}</h2>
            <p className="mt-1 text-sm text-gray-500">Hạn trả hiện tại: {order.dueAt ? formatTime(order.dueAt) : ""}</p>

            {max === 0 ? (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                {order.days >= EXTEND.maxTotalDays
                  ? `Mỗi đơn thuê tối đa ${EXTEND.maxTotalDays} ngày. Hãy trả đồ rồi thuê đơn mới nếu bạn vẫn cần.`
                  : "Món này đã có người đặt trước ngay sau hạn trả của bạn, nên không gia hạn thêm được. Hãy trả đúng hạn nhé."}
              </p>
            ) : (
              <>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">Thêm số ngày</p>
                    <p className="text-xs text-gray-500">Còn gia hạn được tối đa {max} ngày</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Step label="Bớt 1 ngày" disabled={days <= 1} onClick={() => setExtra(days - 1)}>
                      −
                    </Step>
                    <span className="w-6 text-center text-lg font-semibold">{days}</span>
                    <Step label="Thêm 1 ngày" disabled={days >= max} onClick={() => setExtra(days + 1)}>
                      +
                    </Step>
                  </div>
                </div>

                <dl className="mt-4 space-y-1 rounded-2xl bg-gray-50 p-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <dt>Hạn trả mới</dt>
                    <dd className="font-medium text-gray-900">{formatTime(newDue)}</dd>
                  </div>
                  {q.discountTotal > 0 ? (
                    <div className="flex justify-between text-gray-600">
                      <dt>Ưu đãi</dt>
                      <dd className="text-emerald-700">−{formatVND(q.discountTotal)}</dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold">
                    <dt>Tiền thuê thêm</dt>
                    <dd className="text-brand-600">{formatVND(q.rentTotal)}</dd>
                  </div>
                </dl>
                <p className="mt-2 text-xs text-gray-500">Tiền cọc giữ nguyên, vẫn hoàn ngay khi bạn trả đồ vào tủ.</p>

                <fieldset className="mt-4">
                  <legend className="mb-2 text-sm font-medium">Thanh toán qua</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {METHODS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={method === m}
                        onClick={() => setMethod(m)}
                        className={`rounded-xl border px-2 py-2 text-sm ${method === m ? "border-brand-600 bg-brand-50 font-semibold text-brand-700" : "border-gray-200 text-gray-600"}`}
                      >
                        {METHOD_LABEL[m]}
                      </button>
                    ))}
                  </div>
                  {method === "wallet" ? <p className="mt-1 text-xs text-gray-500">Số dư {formatVND(state.wallet)} (tiền ảo)</p> : null}
                </fieldset>

                {error ? <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}

                <button type="button" onClick={pay} className="mt-5 w-full rounded-full bg-brand-600 py-3 font-semibold text-white active:bg-brand-700">
                  Thanh toán {formatVND(q.rentTotal)}
                </button>
              </>
            )}
            <button type="button" onClick={onClose} className="mt-2 w-full py-1 text-sm text-gray-500">
              Đóng
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}

function Step({ children, label, disabled, onClick }: { children: React.ReactNode; label: string; disabled: boolean; onClick: () => void }) {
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
