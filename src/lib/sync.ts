/**
 * Đồng bộ dữ liệu demo với database Neon qua /api/sync, để nhiều máy thấy chung một dữ liệu:
 * Admin thấy đơn của mọi khách, khách đăng nhập được ở máy khác, hai khách không thuê trùng một ngăn tủ.
 *
 * Cách làm đơn giản cho bản demo: trình duyệt vẫn lưu mọi thứ trong localStorage như trước,
 * mỗi lần dữ liệu đổi thì gửi bản mới lên, và định kỳ tải bản mới nhất về. Bản nào lưu sau thì được giữ.
 * Chưa cấu hình DATABASE_URL thì máy chủ trả về enabled: false và web chạy như cũ, chỉ trên trình duyệt.
 */

import { useSyncExternalStore } from "react";
import { onChange } from "@/lib/stores/changes";
import { allUsers, applyRemoteUsers, userById, type User } from "@/lib/stores/auth-store";
import { applyRemoteAccount, readAccount, touchAccount, type DemoState } from "@/lib/stores/demo-store";
import { applyRemoteOps, readOps, type OpsState } from "@/lib/stores/ops-store";

export type SyncStatus = { mode: "unknown" | "on" | "off" | "error"; lastAt: number | null };

type RemoteAccount = { userId: string; profile: User; state: DemoState; updatedAt: number };

let status: SyncStatus = { mode: "unknown", lastAt: null };
const statusListeners = new Set<() => void>();

const mode = () => status.mode;

function setStatus(next: Partial<SyncStatus>) {
  status = { ...status, ...next };
  statusListeners.forEach((l) => l());
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (l) => {
      statusListeners.add(l);
      return () => statusListeners.delete(l);
    },
    () => status,
    () => status,
  );
}

// ---------- Gửi lên ----------

/** Bỏ ảnh chụp trước khi gửi: ảnh nặng và là dữ liệu cá nhân, chỉ giữ trên máy đã chụp. */
function slimState(s: DemoState): DemoState {
  const photo = (p: string | null) => (p && p !== "sample" ? "sample" : p);
  return { ...s, orders: s.orders.map((o) => ({ ...o, pickupPhoto: photo(o.pickupPhoto), returnPhoto: photo(o.returnPhoto) })) };
}

function slimProfile(u: User): User {
  return { ...u, idCard: u.idCard ? { photo: "sample", at: u.idCard.at } : undefined };
}

const pendingAccounts = new Set<string>();
let pendingOps = false;
let timer: ReturnType<typeof setTimeout> | null = null;

function schedule() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void flush(), 800);
}

async function put(url: string, body: unknown, keepalive = false) {
  const res = await fetch(url, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    keepalive,
  });
  const data = (await res.json()) as { enabled: boolean; error?: string };
  if (!data.enabled) setStatus({ mode: "off" });
  else if (!res.ok) throw new Error(data.error ?? res.statusText);
  return data.enabled;
}

async function pushAccount(userId: string, keepalive = false) {
  const profile = userById(userId);
  if (!profile) return;
  const state = readAccount(userId);
  await put(
    "/api/sync/accounts",
    {
      userId,
      profile: slimProfile(profile),
      state: state ? slimState(state) : {},
      updatedAt: state?.updatedAt ?? profile.createdAt,
    },
    keepalive,
  );
}

async function pushOps(keepalive = false) {
  const ops = readOps();
  await put("/api/sync/ops", { data: ops, updatedAt: ops.updatedAt ?? 1 }, keepalive);
}

/** Gửi ngay những gì đang chờ (gọi khi rời trang). */
export async function flush(keepalive = false) {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (status.mode === "off") {
    pendingAccounts.clear();
    pendingOps = false;
    return;
  }
  const ids = [...pendingAccounts];
  pendingAccounts.clear();
  const ops = pendingOps;
  pendingOps = false;
  try {
    for (const id of ids) await pushAccount(id, keepalive);
    if (ops) await pushOps(keepalive);
    if (mode() !== "off") setStatus({ mode: "on", lastAt: Date.now() });
  } catch {
    // Mất mạng hoặc database lỗi: giữ lại để gửi lần sau.
    ids.forEach((id) => pendingAccounts.add(id));
    pendingOps ||= ops;
    setStatus({ mode: "error" });
  }
}

let started = false;

/** Bắt đầu nghe thay đổi trên máy để gửi lên (gọi một lần khi mở web). */
export function startSync() {
  if (started || typeof window === "undefined") return;
  started = true;
  onChange((c) => {
    if (c.kind === "ops") pendingOps = true;
    else {
      // Đổi hồ sơ: đánh dấu tài khoản mới hơn để bản trên máy chủ được thay.
      if (c.profile) touchAccount(c.userId);
      pendingAccounts.add(c.userId);
    }
    schedule();
  });
}

// ---------- Tải về ----------

function applyAccounts(list: RemoteAccount[]) {
  applyRemoteUsers(list.map((a) => a.profile).filter((p) => p && typeof p.id === "string" && typeof p.phone === "string"));
  for (const a of list) {
    if (a.state && typeof a.state === "object") applyRemoteAccount(a.userId, a.state, a.updatedAt);
  }
}

let pulling: Promise<void> | null = null;

/** Tải mọi tài khoản và dữ liệu bảo trì mới nhất về máy; tài khoản trên máy chưa có trên máy chủ thì gửi lên. */
export function pullAll(): Promise<void> {
  pulling ??= (async () => {
    try {
      await flush();
      const res = await fetch("/api/sync/accounts", { cache: "no-store" });
      const data = (await res.json()) as { enabled: boolean; accounts?: RemoteAccount[]; error?: string };
      if (!data.enabled) return setStatus({ mode: "off" });
      if (!res.ok || !data.accounts) throw new Error(data.error);
      applyAccounts(data.accounts);

      // Tài khoản tạo trên máy này trước khi có database: gửi lên một lần.
      const remoteAt = new Map(data.accounts.map((a) => [a.userId, a.updatedAt]));
      for (const u of allUsers()) {
        const local = readAccount(u.id);
        if (!remoteAt.has(u.id) || (local?.updatedAt ?? 0) > (remoteAt.get(u.id) ?? 0)) pendingAccounts.add(u.id);
      }

      const opsRes = await fetch("/api/sync/ops", { cache: "no-store" });
      const opsData = (await opsRes.json()) as { enabled: boolean; ops?: { data: OpsState; updatedAt: number } | null };
      if (opsData.ops) applyRemoteOps(opsData.ops.data, opsData.ops.updatedAt);
      if (!opsData.ops || (readOps().updatedAt ?? 0) > opsData.ops.updatedAt) pendingOps = true;

      setStatus({ mode: "on", lastAt: Date.now() });
      if (pendingAccounts.size || pendingOps) await flush();
    } catch {
      setStatus({ mode: "error" });
    } finally {
      pulling = null;
    }
  })();
  return pulling;
}

/** Đăng nhập ở máy khác: tìm tài khoản theo số điện thoại trên máy chủ (chờ tối đa vài giây). */
export async function pullAccountByPhone(phone: string): Promise<void> {
  if (status.mode === "off") return;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(`/api/sync/accounts?phone=${encodeURIComponent(phone)}`, { cache: "no-store", signal: ctrl.signal });
    const data = (await res.json()) as { enabled: boolean; account?: RemoteAccount | null };
    if (!data.enabled) return setStatus({ mode: "off" });
    if (data.account) applyAccounts([data.account]);
    setStatus({ mode: "on", lastAt: Date.now() });
  } catch {
    setStatus({ mode: "error" });
  } finally {
    clearTimeout(t);
  }
}
