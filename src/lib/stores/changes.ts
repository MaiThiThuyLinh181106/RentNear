/**
 * Báo có thay đổi dữ liệu trên trình duyệt để bộ đồng bộ (src/lib/sync.ts) gửi lên máy chủ.
 * Tách riêng để các kho dữ liệu không phải nhập bộ đồng bộ (tránh nhập vòng).
 */

/** profile: đổi hồ sơ (tên, đồng ý điều khoản, CCCD) chứ không phải trạng thái thuê. */
export type Change = { kind: "account"; userId: string; profile?: boolean } | { kind: "ops" };

const listeners = new Set<(c: Change) => void>();

export function emitChange(c: Change) {
  listeners.forEach((l) => l(c));
}

export function onChange(listener: (c: Change) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
