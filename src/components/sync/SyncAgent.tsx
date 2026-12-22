"use client";

import { useEffect } from "react";
import { flush, pullAll, startSync } from "@/lib/sync";

/** Đồng bộ với database: tải về khi mở trang, mỗi 30 giây và khi quay lại tab; gửi nốt khi rời trang. */
export function SyncAgent() {
  useEffect(() => {
    startSync();
    void pullAll();
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") void pullAll();
    }, 30_000);
    const onFocus = () => void pullAll();
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush(true);
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);
  return null;
}
