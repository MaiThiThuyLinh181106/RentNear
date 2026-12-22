"use client";

import { useEffect, useState } from "react";

/** Thời điểm hiện tại, cập nhật mỗi `everyMs` (mặc định 1 phút). Lúc dựng trên máy chủ là 0. */
export function useNow(everyMs = 60_000) {
  const [now, setNow] = useState(() => (typeof window === "undefined" ? 0 : Date.now()));
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), everyMs);
    return () => window.clearInterval(t);
  }, [everyMs]);
  return now;
}
