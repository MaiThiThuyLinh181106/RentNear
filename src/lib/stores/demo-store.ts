/**
 * Trạng thái demo của từng tài khoản, lưu ngay trên trình duyệt (localStorage).
 * Mỗi tài khoản có ví tiền ảo, đơn thuê và gói hội viên riêng, nên nhiều người
 * thử cùng lúc không ảnh hưởng nhau và không cần máy chủ hay database.
 */

import { useSyncExternalStore } from "react";
import { getItem, getStation, MEMBERSHIP, stations } from "@/data/catalog";
import { currentUser, currentUserId, subscribeAuth, type User } from "@/lib/stores/auth-store";
import { initialLockers } from "@/data/lockers";
import { blockedLockers, readOps } from "@/lib/stores/ops-store";
import { emitChange } from "@/lib/stores/changes";
import { MAX_DAYS, quote, type Quote } from "@/lib/pricing";
import { isLost, lateDays as countLateDays, lateFee as computeLateFee, needsIdCheck, POLICY, protectionFee, type DamageLevel } from "@/data/policy";

export type PayMethod = "zalopay" | "momo" | "wallet";
/** lost: quá hạn 3 ngày chưa trả, coi như mất. */
export type OrderStatus = "paid" | "picked_up" | "returned" | "cancelled" | "lost";
/** Ảnh tình trạng đồ: ảnh chụp thật (data URL) hoặc "sample" khi người dùng bỏ qua. */
export type Photo = string | "sample" | null;

export type OrderLine = { itemId: string; lockerId: number; price: number; deposit: number };

export type Order = {
  id: string;
  /** Trạm nơi đặt đơn. Đơn cũ không có trường này thuộc trạm đầu tiên. */
  stationId?: string;
  code: string;
  createdAt: number;
  days: number;
  comboId: string | null;
  lines: OrderLine[];
  rentTotal: number;
  depositTotal: number;
  method: PayMethod;
  perks: string[];
  status: OrderStatus;
  pickedUpAt: number | null;
  dueAt: number | null;
  returnedAt: number | null;
  pickupPhoto: Photo;
  returnPhoto: Photo;
  /** Gói bảo vệ đã mua cho đơn (0 hoặc không có nếu không mua). */
  protectionTotal?: number;
  /** Số ngày trễ và phí trễ đã trừ vào cọc lúc trả. */
  lateDays?: number;
  lateFee?: number;
  /** Lúc hệ thống coi đơn là mất đồ (quá hạn 3 ngày). */
  lostAt?: number;
  /** Đặt trước: lúc khách được mở tủ lấy đồ. Không có nghĩa là thuê ngay. */
  startAt?: number | null;
  /** Các lần gia hạn khi đang thuê. */
  extensions?: { at: number; days: number; price: number; method: PayMethod }[];
};

export type ClaimKind = "light" | "heavy" | "lost";

/** Khoản bồi thường khách cần trả sau khi nhân viên chấm mức hỏng, hoặc khi đồ bị coi là mất. */
export type Claim = {
  id: string;
  orderId: string;
  orderCode: string;
  itemId: string | null;
  kind: ClaimKind;
  amount: number;
  note: string;
  createdAt: number;
  /** Miễn phí nhờ gói bảo vệ. */
  waived: boolean;
  paidAt: number | null;
  paidMethod: PayMethod | null;
};

export type TxType =
  | "topup"
  | "payment"
  | "deposit_hold"
  | "deposit_refund"
  | "membership"
  | "refund"
  | "protection"
  | "late_fee"
  | "deposit_forfeit"
  | "compensation";

export type Tx = {
  id: string;
  at: number;
  type: TxType;
  amount: number; // âm = trả ra, dương = nhận về
  method: PayMethod;
  note: string;
};

/** startAt: thời điểm nhận đồ khi đặt trước, null nếu thuê ngay. */
export type Draft = { itemIds: string[]; days: number; comboId: string | null; startAt?: number | null };

export type DemoState = {
  version: 1;
  wallet: number; // số dư Ví RentNear (tiền ảo)
  freeFirstUsed: boolean;
  memberUntil: number | null;
  memberRentalsLeft: number;
  orders: Order[];
  txs: Tx[];
  draft: Draft | null;
  seenIntro: boolean;
  /** Trạm người dùng đang chọn (gần nhà nhất). */
  stationId: string;
  claims: Claim[];
  /** Tài khoản bị khoá (không thuê được) do chưa trả đồ quá 3 ngày. */
  lockedAt: number | null;
  lockReason: string | null;
  /** Lần thay đổi gần nhất, để đồng bộ giữa các máy (bản mới hơn được giữ). */
  updatedAt?: number;
};

export const START_BALANCE = 20_000_000;
const KEY_PREFIX = "rentnear-demo-v1:";

/** Khoá lưu dữ liệu demo của tài khoản đang đăng nhập. */
function storageKey() {
  return KEY_PREFIX + (currentUserId() ?? "guest");
}

export const METHOD_LABEL: Record<PayMethod, string> = {
  zalopay: "ZaloPay",
  momo: "MoMo",
  wallet: "Ví RentNear",
};

function initialState(): DemoState {
  return {
    version: 1,
    wallet: START_BALANCE,
    freeFirstUsed: false,
    memberUntil: null,
    memberRentalsLeft: 0,
    orders: [],
    txs: [],
    draft: null,
    seenIntro: false,
    stationId: stations[0].id,
    claims: [],
    lockedAt: null,
    lockReason: null,
  };
}

const SERVER_STATE = initialState();
let cache: DemoState | null = null;
let cacheKey: string | null = null;
const listeners = new Set<() => void>();

function parse(raw: string | null): DemoState {
  return raw ? { ...initialState(), ...(JSON.parse(raw) as Partial<DemoState>) } : initialState();
}

function read(): DemoState {
  const key = storageKey();
  if (cache && cacheKey === key) return cache;
  cacheKey = key;
  try {
    cache = parse(window.localStorage.getItem(key));
  } catch {
    cache = initialState();
  }
  return cache;
}

/** Dữ liệu demo của mọi tài khoản trên trình duyệt này (cho trang quản trị). Có database thì gồm cả tài khoản ở máy khác. */
export function readAllAccounts(): { userId: string; state: DemoState }[] {
  const out: { userId: string; state: DemoState }[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(KEY_PREFIX)) continue;
      out.push({ userId: key.slice(KEY_PREFIX.length), state: parse(window.localStorage.getItem(key)) });
    }
  } catch {
    // Bỏ qua.
  }
  return out;
}

// Đơn đang hoạt động của các tài khoản khác (cùng trình duyệt hoặc tải về từ database), để không xếp trùng ngăn tủ.
let othersVersion = 0;
let othersCache: { key: string; version: number; orders: Order[] } | null = null;

function otherActiveOrders(): Order[] {
  if (typeof window === "undefined") return [];
  const me = storageKey();
  if (othersCache && othersCache.key === me && othersCache.version === othersVersion) return othersCache.orders;
  const orders = readAllAccounts()
    .filter((a) => KEY_PREFIX + a.userId !== me)
    .flatMap((a) => activeOrders(a.state));
  othersCache = { key: me, version: othersVersion, orders };
  return orders;
}

/** Ngăn tủ đang giữ đồ cho khách khác (đã thanh toán chờ lấy, hoặc đồ đang ở nhà khách). */
export function lockerTakenByOther(stationId: string, lockerId: number, now: number) {
  return otherActiveOrders().some(
    (o) => orderStationId(o) === stationId && !isReserved(o, now) && o.lines.some((l) => l.lockerId === lockerId),
  );
}

function persist(state: DemoState) {
  const KEY = storageKey();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Bộ nhớ đầy (thường do ảnh): bỏ ảnh của các đơn đã xong rồi lưu lại.
    try {
      const slim: DemoState = {
        ...state,
        orders: state.orders.map((o) =>
          o.status === "returned" || o.status === "cancelled" ? { ...o, pickupPhoto: null, returnPhoto: null } : o,
        ),
      };
      window.localStorage.setItem(KEY, JSON.stringify(slim));
    } catch {
      // Bỏ qua: trạng thái vẫn còn trong bộ nhớ cho tới khi tải lại trang.
    }
  }
}

function setState(next: DemoState) {
  const stamped = { ...next, updatedAt: Date.now() };
  cache = stamped;
  persist(stamped);
  listeners.forEach((l) => l());
  const userId = currentUserId();
  if (userId) emitChange({ kind: "account", userId });
}

export function update(fn: (s: DemoState) => DemoState) {
  setState(fn(read()));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === storageKey()) {
      cache = null;
      listener();
    } else if (e.key?.startsWith(KEY_PREFIX)) {
      othersVersion++;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  // Đổi tài khoản thì đọc lại dữ liệu của tài khoản mới.
  const unsubAuth = subscribeAuth(listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    unsubAuth();
  };
}

/** Đọc trạng thái demo. Lúc dựng trang trên máy chủ trả về trạng thái mặc định. */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, read, () => SERVER_STATE);
}

const noopSubscribe = () => () => {};
/** true sau khi trang đã chạy trên trình duyệt (đã đọc được localStorage). */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

// ---------- Tiện ích ----------

function uid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function orderCode() {
  return "RN" + Math.floor(1000 + Math.random() * 9000);
}

export function isMember(s: DemoState, now: number) {
  return s.memberUntil !== null && s.memberUntil > now;
}

export function activeOrders(s: DemoState) {
  return s.orders.filter((o) => o.status === "paid" || o.status === "picked_up");
}

export const DAY = 86_400_000;

/** Đơn đặt trước chưa tới giờ nhận đồ. */
export function isReserved(o: Order, now: number) {
  return o.status === "paid" && !!o.startAt && o.startAt > now;
}

/** Khoảng thời gian một đơn giữ ngăn tủ: từ lúc nhận (hoặc lúc đặt) tới hạn trả. Quá hạn thì vẫn giữ tới khi trả. */
export function orderWindow(o: Order, now: number): [number, number] {
  const start = o.startAt ?? o.pickedUpAt ?? o.createdAt;
  let end = o.dueAt ?? Math.max(start, o.status === "paid" ? now : start) + o.days * DAY;
  if (o.status === "picked_up" && end < now) end = now + DAY;
  return [start, end];
}

/** Ngăn tủ bị giữ trong khoảng [from, to) tại một trạm, tính cả đơn của khách khác. */
function busyLockersBetween(s: DemoState, stationId: string, from: number, to: number) {
  const now = Date.now();
  return new Set(
    [...activeOrders(s), ...otherActiveOrders()]
      .filter((o) => orderStationId(o) === stationId)
      .filter((o) => {
        const [a, b] = orderWindow(o, now);
        return a < to && b > from;
      })
      .flatMap((o) => o.lines.map((l) => l.lockerId)),
  );
}

export function orderStationId(o: Order) {
  return o.stationId ?? stations[0].id;
}

/** Trạm người dùng đang chọn. */
export function currentStation(s: DemoState) {
  return getStation(s.stationId);
}

export function setStation(stationId: string) {
  update((s) => ({ ...s, stationId: getStation(stationId).id }));
}

/**
 * Số chiếc còn có thể thuê tại một trạm (mặc định trạm đang chọn), theo các đơn của chính người xem.
 * Không truyền thời gian thì tính cho lúc này; đặt trước thì truyền khoảng nhận đồ tới hạn trả.
 */
export function available(s: DemoState, itemId: string, stationId: string = s.stationId, from?: number, to?: number) {
  const item = getItem(itemId);
  if (!item) return 0;
  const start = from ?? Date.now();
  const busyLockers = busyLockersBetween(s, stationId, start, to ?? start + 1);
  const blocked = blockedLockers(readOps(), stationId);
  return initialLockers().filter((l) => l.itemId === itemId && !busyLockers.has(l.id) && !blocked.has(l.id)).length;
}

// ---------- Chính sách cọc, hỏng, mất đồ ----------

/** Tài khoản mới: chưa có đơn nào trả đúng hạn. */
export function isNewAccount(s: DemoState) {
  return !s.orders.some((o) => o.status === "returned" && !o.lateDays);
}

export function activeItemCount(s: DemoState) {
  return activeOrders(s).reduce((n, o) => n + o.lines.length, 0);
}

export function unpaidClaims(s: DemoState) {
  return s.claims.filter((c) => c.paidAt === null && !c.waived && c.amount > 0);
}

export type RentCheck = {
  /** Lý do không thể thuê (tài khoản khoá, vượt giới hạn tài khoản mới). */
  blocked: string | null;
  /** Cần chụp CCCD vì có món trên 1 triệu. */
  needId: boolean;
  /** Tài khoản cũ chưa đồng ý điều khoản bồi thường. */
  needConsent: boolean;
};

/** Kiểm tra trước khi thanh toán theo chính sách thuê đồ. */
export function rentCheck(s: DemoState, user: User | null, itemIds: string[]): RentCheck {
  let blocked: string | null = null;
  if (s.lockedAt) {
    blocked = `Tài khoản đang bị khoá: ${s.lockReason ?? "chưa trả đồ"}. Thanh toán khoản bồi thường ở mục Đơn thuê để mở lại.`;
  } else if (isNewAccount(s) && activeItemCount(s) + itemIds.length > POLICY.newAccountMaxItems) {
    blocked =
      activeItemCount(s) > 0
        ? "Tài khoản mới chỉ thuê 1 món một lúc. Hãy trả món đang thuê trước, sau lần trả đúng hạn đầu tiên bạn sẽ thuê được nhiều món."
        : "Tài khoản mới chỉ thuê 1 món một lúc. Hãy bớt lại 1 món, sau lần trả đúng hạn đầu tiên bạn sẽ thuê được nhiều món và combo.";
  }
  const needId = itemIds.some((id) => {
    const item = getItem(id);
    return item ? needsIdCheck(item) : false;
  });
  return { blocked, needId: needId && !user?.idCard, needConsent: !user?.consentAt };
}

/** Tiền gói bảo vệ cho các món trong bản nháp. */
export function protectionFor(itemIds: string[]) {
  return itemIds.reduce((n, id) => {
    const item = getItem(id);
    return n + (item ? protectionFee(item) : 0);
  }, 0);
}

/** Phí trễ tạm tính nếu trả đồ vào lúc `at`. */
export function lateFeeAt(o: Order, at: number) {
  const days = countLateDays(o.dueAt, at);
  const fee = computeLateFee(
    days,
    o.lines.map((l) => getItem(l.itemId)!).filter(Boolean),
    o.depositTotal,
  );
  return { days, fee };
}

/** Đơn quá hạn 3 ngày: coi như mất, giữ cọc, tính phần chênh đến giá trị món và khoá tài khoản. */
export function applyLost(s: DemoState, now: number): DemoState {
  const lost = s.orders.filter((o) => o.status === "picked_up" && isLost(o.dueAt, now));
  if (lost.length === 0) return s;
  const claims: Claim[] = [];
  const txs: Tx[] = [];
  for (const o of lost) {
    const value = o.lines.reduce((n, l) => n + (getItem(l.itemId)?.retailPrice ?? 0), 0);
    const rest = Math.max(0, value - o.depositTotal);
    txs.push({ id: uid(), at: now, type: "deposit_forfeit", amount: 0, method: o.method, note: `Giữ toàn bộ cọc ${o.depositTotal.toLocaleString("vi-VN")}đ · đơn ${o.code} quá hạn ${POLICY.lostAfterDays} ngày` });
    claims.push({
      id: uid(),
      orderId: o.id,
      orderCode: o.code,
      itemId: null,
      kind: "lost",
      amount: rest,
      note: `Quá hạn ${POLICY.lostAfterDays} ngày chưa trả, coi như mất. Giữ cọc và thu phần chênh đến giá trị món.`,
      createdAt: now,
      waived: false,
      paidAt: rest > 0 ? null : now,
      paidMethod: null,
    });
  }
  const ids = new Set(lost.map((o) => o.id));
  return {
    ...s,
    orders: s.orders.map((o) => (ids.has(o.id) ? { ...o, status: "lost" as const, lostAt: now } : o)),
    claims: [...claims, ...s.claims],
    txs: [...txs, ...s.txs],
    lockedAt: s.lockedAt ?? now,
    lockReason: s.lockReason ?? `đơn ${lost.map((o) => o.code).join(", ")} quá hạn ${POLICY.lostAfterDays} ngày chưa trả đồ`,
  };
}

/** Áp dụng chính sách mất đồ cho tài khoản đang đăng nhập (gọi khi mở app). */
export function sweepPolicies() {
  const s = read();
  const next = applyLost(s, Date.now());
  if (next !== s) setState(next);
}

export function heldDeposit(s: DemoState) {
  return activeOrders(s).reduce((n, o) => n + o.depositTotal, 0);
}

export function quoteFor(s: DemoState, draft: Draft, now: number): Quote {
  return quote({
    itemIds: draft.itemIds,
    days: draft.days,
    comboId: draft.comboId,
    firstFree: !s.freeFirstUsed,
    member: isMember(s, now),
    memberRentalsLeft: s.memberRentalsLeft,
  });
}

// ---------- Hành động ----------

/** Giờ nhận đồ sớm nhất và muộn nhất khi đặt trước. */
export const RESERVE = { maxDaysAhead: 30, hours: [8, 10, 12, 14, 16, 18, 20] };

export function setDraft(draft: Draft) {
  update((s) => ({ ...s, draft }));
}

export function markIntroSeen() {
  update((s) => ({ ...s, seenIntro: true }));
}

/** Mở lại màn hướng dẫn cho người mới (từ trang Tài khoản). */
export function showIntroAgain() {
  update((s) => ({ ...s, seenIntro: false }));
}

export type PayResult = { ok: true; order: Order } | { ok: false; error: string };

/** Thanh toán bản nháp đơn thuê (giả lập) và tạo đơn, xếp đồ vào ngăn tủ. */
export function checkout(method: PayMethod, protection = false): PayResult {
  const s = read();
  const draft = s.draft;
  if (!draft || draft.itemIds.length === 0) return { ok: false, error: "Chưa có món đồ nào trong đơn." };

  const check = rentCheck(s, currentUser(), draft.itemIds);
  if (check.blocked) return { ok: false, error: check.blocked };
  if (check.needConsent) return { ok: false, error: "Hãy đồng ý điều khoản bồi thường trước khi thuê." };
  if (check.needId) return { ok: false, error: "Món trên 1 triệu cần chụp CCCD trước khi thuê." };

  const now = Date.now();
  const q = quoteFor(s, draft, now);
  const protectionTotal = protection ? protectionFor(draft.itemIds) : 0;
  const payTotal = q.payTotal + protectionTotal;
  const startAt = draft.startAt && draft.startAt > now ? draft.startAt : null;
  if (startAt && startAt > now + RESERVE.maxDaysAhead * DAY) {
    return { ok: false, error: `Chỉ đặt trước được trong vòng ${RESERVE.maxDaysAhead} ngày.` };
  }
  const from = startAt ?? now;
  const to = from + q.days * DAY;

  for (const id of draft.itemIds) {
    const need = draft.itemIds.filter((x) => x === id).length;
    if (available(s, id, s.stationId, from, to) < need) {
      return {
        ok: false,
        error: startAt
          ? `${getItem(id)?.name ?? "Món đồ"} đã kín lịch vào những ngày này. Hãy chọn ngày khác.`
          : available(s, id) >= need
            ? `${getItem(id)?.name ?? "Món đồ"} đã được đặt trước trong những ngày tới. Hãy bớt số ngày thuê.`
            : `${getItem(id)?.name ?? "Món đồ"} vừa hết tại trạm.`,
      };
    }
  }
  if (method === "wallet" && s.wallet < payTotal) {
    return { ok: false, error: "Số dư Ví RentNear không đủ. Hãy nạp thêm tiền ảo hoặc chọn ZaloPay/MoMo." };
  }

  // Chọn ngăn tủ đang chứa món đồ và còn trống trong suốt thời gian thuê
  const busyLockers = busyLockersBetween(s, s.stationId, from, to);
  const blocked = blockedLockers(readOps(), s.stationId);
  const lockers = initialLockers();
  const lines: OrderLine[] = [];
  for (const line of q.lines) {
    const slot = lockers.find((l) => l.itemId === line.item.id && !busyLockers.has(l.id) && !blocked.has(l.id));
    if (!slot) return { ok: false, error: `${line.item.name} vừa hết tại trạm.` };
    busyLockers.add(slot.id);
    lines.push({ itemId: line.item.id, lockerId: slot.id, price: line.price, deposit: line.deposit });
  }

  const order: Order = {
    id: uid(),
    stationId: s.stationId,
    code: orderCode(),
    createdAt: now,
    days: q.days,
    comboId: draft.comboId,
    lines,
    rentTotal: q.rentTotal,
    depositTotal: q.depositTotal,
    method,
    perks: q.perks,
    status: "paid",
    pickedUpAt: null,
    dueAt: null,
    returnedAt: null,
    pickupPhoto: null,
    returnPhoto: null,
    protectionTotal,
    startAt,
  };

  const names = lines.map((l) => getItem(l.itemId)?.name).join(", ");
  const txs: Tx[] = [
    {
      id: uid(),
      at: now,
      type: "payment",
      amount: -q.rentTotal,
      method,
      note: `${startAt ? `Đặt trước từ ${formatTime(startAt)}, thuê` : "Tiền thuê"} ${q.days} ngày · ${names}`,
    },
    { id: uid(), at: now, type: "deposit_hold", amount: -q.depositTotal, method, note: `Tạm giữ cọc · đơn ${order.code}` },
  ];
  if (protectionTotal > 0) {
    txs.push({ id: uid(), at: now, type: "protection", amount: -protectionTotal, method, note: `Gói bảo vệ · đơn ${order.code}` });
  }

  setState({
    ...s,
    wallet: method === "wallet" ? s.wallet - payTotal : s.wallet,
    freeFirstUsed: s.freeFirstUsed || q.usedFirstFree,
    memberRentalsLeft: s.memberRentalsLeft - q.memberRentalsUsed,
    orders: [order, ...s.orders],
    txs: [...txs.reverse(), ...s.txs],
    draft: null,
  });
  return { ok: true, order };
}

export function cancelOrder(orderId: string) {
  update((s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (!o || o.status !== "paid") return s;
    const now = Date.now();
    const refund = o.rentTotal + o.depositTotal + (o.protectionTotal ?? 0);
    return {
      ...s,
      wallet: o.method === "wallet" ? s.wallet + refund : s.wallet,
      orders: s.orders.map((x) => (x.id === orderId ? { ...x, status: "cancelled" as const } : x)),
      txs: [
        { id: uid(), at: now, type: "refund", amount: refund, method: o.method, note: `Hủy ${o.startAt && o.startAt > now ? "đơn đặt trước" : "đơn"} ${o.code}, hoàn toàn bộ tiền đã trả` },
        ...s.txs,
      ],
    };
  });
}

/** Lấy đồ. Đơn đặt trước chỉ mở tủ từ giờ nhận đã chọn, và thời gian thuê tính từ giờ đó. */
export function confirmPickup(orderId: string, photo: Photo) {
  update((s) => {
    const now = Date.now();
    return {
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId && o.status === "paid" && !isReserved(o, now)
          ? { ...o, status: "picked_up" as const, pickedUpAt: now, dueAt: (o.startAt ?? now) + o.days * DAY, pickupPhoto: photo }
          : o,
      ),
    };
  });
}

/** Gia hạn: tối đa tổng số ngày của một đơn (kể cả các lần gia hạn). */
export const EXTEND = { maxTotalDays: 14 };

/** Giá gia hạn thêm `extra` ngày: theo giá thuê ngày của các món (giá combo nếu đơn là combo), hội viên vẫn được giảm đồ Cao cấp. */
export function extendQuote(s: DemoState, o: Order, extra: number, now: number) {
  return quote({
    itemIds: o.lines.map((l) => l.itemId),
    days: extra,
    comboId: o.comboId,
    firstFree: false,
    member: isMember(s, now),
    memberRentalsLeft: 0,
  });
}

/** Số ngày còn gia hạn được: chưa quá hạn, không vượt tổng ngày tối đa, không chồng lên lịch đặt trước. */
export function maxExtendDays(s: DemoState, o: Order, now: number) {
  if (o.status !== "picked_up" || !o.dueAt || o.dueAt <= now) return 0;
  const limit = Math.min(MAX_DAYS, EXTEND.maxTotalDays - o.days);
  let ok = 0;
  for (let d = 1; d <= limit; d++) {
    const busy = busyLockersBetween(s, orderStationId(o), o.dueAt, o.dueAt + d * DAY);
    if (o.lines.some((l) => busy.has(l.lockerId))) break;
    ok = d;
  }
  return ok;
}

export function extendOrder(orderId: string, extra: number, method: PayMethod): { ok: boolean; error?: string } {
  const s = read();
  const o = s.orders.find((x) => x.id === orderId);
  const now = Date.now();
  if (!o || o.status !== "picked_up" || !o.dueAt) return { ok: false, error: "Chỉ gia hạn được đơn đang thuê." };
  if (o.dueAt <= now) return { ok: false, error: "Đơn đã quá hạn trả nên không gia hạn được nữa. Hãy trả đồ sớm để giảm phí trễ." };
  if (extra < 1 || extra > maxExtendDays(s, o, now)) {
    return { ok: false, error: "Không gia hạn được số ngày này: đã có người đặt trước hoặc vượt quá thời gian thuê tối đa." };
  }
  const q = extendQuote(s, o, extra, now);
  if (method === "wallet" && s.wallet < q.rentTotal) return { ok: false, error: "Số dư Ví RentNear không đủ." };
  const dueAt = o.dueAt + extra * DAY;
  setState({
    ...s,
    wallet: method === "wallet" ? s.wallet - q.rentTotal : s.wallet,
    orders: s.orders.map((x) =>
      x.id === orderId
        ? {
            ...x,
            dueAt,
            days: x.days + extra,
            rentTotal: x.rentTotal + q.rentTotal,
            extensions: [...(x.extensions ?? []), { at: now, days: extra, price: q.rentTotal, method }],
          }
        : x,
    ),
    txs: [
      { id: uid(), at: now, type: "payment", amount: -q.rentTotal, method, note: `Gia hạn ${extra} ngày · đơn ${o.code}, hạn mới ${formatTime(dueAt)}` },
      ...s.txs,
    ],
  });
  return { ok: true };
}

/** Trả đồ: hoàn cọc ngay (trừ phí trễ hạn nếu có). Hỏng đồ được nhân viên chấm sau và liên hệ bồi thường. */
export function confirmReturn(orderId: string, photo: Photo) {
  update((s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (!o || o.status !== "picked_up") return s;
    const now = Date.now();
    const late = lateFeeAt(o, now);
    const refund = o.depositTotal - late.fee;
    const txs: Tx[] = [
      {
        id: uid(),
        at: now,
        type: "deposit_refund",
        amount: refund,
        method: o.method,
        note: late.fee ? `Hoàn cọc · đơn ${o.code} (đã trừ phí trễ)` : `Hoàn cọc tự động · đơn ${o.code}`,
      },
    ];
    if (late.fee) {
      txs.push({ id: uid(), at: now, type: "late_fee", amount: 0, method: o.method, note: `Phí trễ ${late.days} ngày ${late.fee.toLocaleString("vi-VN")}đ trừ vào cọc · đơn ${o.code}` });
    }
    return {
      ...s,
      wallet: o.method === "wallet" ? s.wallet + refund : s.wallet,
      orders: s.orders.map((x) =>
        x.id === orderId ? { ...x, status: "returned" as const, returnedAt: now, returnPhoto: photo, lateDays: late.days, lateFee: late.fee } : x,
      ),
      txs: [...txs, ...s.txs],
    };
  });
}

/** Khách thanh toán một khoản bồi thường. Trả hết các khoản thì tài khoản được mở lại. */
export function payClaim(claimId: string, method: PayMethod): { ok: boolean; error?: string } {
  const s = read();
  const c = s.claims.find((x) => x.id === claimId);
  if (!c || c.paidAt !== null) return { ok: false, error: "Khoản này đã được thanh toán." };
  if (method === "wallet" && s.wallet < c.amount) return { ok: false, error: "Số dư Ví RentNear không đủ." };
  const now = Date.now();
  const claims = s.claims.map((x) => (x.id === claimId ? { ...x, paidAt: now, paidMethod: method } : x));
  const settled = !claims.some((x) => x.paidAt === null && !x.waived && x.amount > 0);
  setState({
    ...s,
    wallet: method === "wallet" ? s.wallet - c.amount : s.wallet,
    claims,
    lockedAt: settled ? null : s.lockedAt,
    lockReason: settled ? null : s.lockReason,
    txs: [{ id: uid(), at: now, type: "compensation", amount: -c.amount, method, note: `Bồi thường · đơn ${c.orderCode}` }, ...s.txs],
  });
  return { ok: true };
}

// ---------- Thao tác của quản lý trên tài khoản khách (cùng trình duyệt) ----------

/** Sửa dữ liệu demo của một tài khoản bất kỳ trên trình duyệt này. */
export function updateAccount(userId: string, fn: (s: DemoState) => DemoState) {
  const key = KEY_PREFIX + userId;
  try {
    const cur = parse(window.localStorage.getItem(key));
    const changed = fn(cur);
    if (changed === cur) return;
    const next = { ...changed, updatedAt: Date.now() };
    window.localStorage.setItem(key, JSON.stringify(next));
    if (key === cacheKey) cache = next;
    othersVersion++;
    emitChange({ kind: "account", userId });
  } catch {
    // Bỏ qua.
  }
  listeners.forEach((l) => l());
}

// ---------- Đồng bộ với database (src/lib/sync.ts) ----------

/** Trạng thái demo đã lưu của một tài khoản (null nếu trình duyệt này chưa có). */
export function readAccount(userId: string): DemoState | null {
  try {
    const raw = window.localStorage.getItem(KEY_PREFIX + userId);
    return raw ? parse(raw) : null;
  } catch {
    return null;
  }
}

/** Đánh dấu tài khoản vừa đổi (ví dụ đổi hồ sơ) để lần đồng bộ sau gửi bản này lên. */
export function touchAccount(userId: string) {
  const cur = readAccount(userId);
  if (!cur) return;
  const next = { ...cur, updatedAt: Date.now() };
  try {
    window.localStorage.setItem(KEY_PREFIX + userId, JSON.stringify(next));
  } catch {
    return;
  }
  if (KEY_PREFIX + userId === cacheKey) cache = next;
}

/**
 * Nhận bản tải về từ database nếu mới hơn bản trên máy. Ảnh chụp không gửi lên máy chủ,
 * nên ảnh thật đang có trên máy này được giữ lại cho đúng đơn.
 */
export function applyRemoteAccount(userId: string, remote: DemoState, remoteAt: number): boolean {
  const key = KEY_PREFIX + userId;
  const local = readAccount(userId);
  if (local && (local.updatedAt ?? 0) >= remoteAt) return false;
  const photos = new Map((local?.orders ?? []).map((o) => [o.id, o]));
  const merged: DemoState = {
    ...parse(JSON.stringify(remote)),
    updatedAt: remoteAt,
    orders: (remote.orders ?? []).map((o) => {
      const mine = photos.get(o.id);
      return mine
        ? {
            ...o,
            pickupPhoto: o.pickupPhoto === "sample" && mine.pickupPhoto ? mine.pickupPhoto : o.pickupPhoto,
            returnPhoto: o.returnPhoto === "sample" && mine.returnPhoto ? mine.returnPhoto : o.returnPhoto,
          }
        : o;
    }),
  };
  try {
    window.localStorage.setItem(key, JSON.stringify(merged));
  } catch {
    return false;
  }
  if (key === cacheKey) cache = merged;
  othersVersion++;
  listeners.forEach((l) => l());
  return true;
}

/** Áp dụng chính sách mất đồ cho mọi tài khoản (trang quản trị gọi khi mở). */
export function sweepAllAccounts(now: number) {
  for (const { userId, state } of readAllAccounts()) {
    if (applyLost(state, now) !== state) updateAccount(userId, (s) => applyLost(s, now));
  }
}

/**
 * Nhân viên chấm mức hỏng một món sau khi khách trả. Hỏng nhẹ có gói bảo vệ thì miễn phí.
 * Khách thấy khoản bồi thường ở mục Đơn thuê và được liên hệ để thanh toán.
 */
export function fileDamageClaim(userId: string, orderId: string, itemId: string, level: Exclude<DamageLevel, "normal">, amount: number, note: string) {
  updateAccount(userId, (s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (!o) return s;
    const waived = level === "light" && (o.protectionTotal ?? 0) > 0;
    const claim: Claim = {
      id: uid(),
      orderId,
      orderCode: o.code,
      itemId,
      kind: level,
      amount: waived ? 0 : Math.max(0, Math.round(amount)),
      note: waived ? `${note}. Miễn phí nhờ gói bảo vệ.` : note,
      createdAt: Date.now(),
      waived,
      paidAt: null,
      paidMethod: null,
    };
    return { ...s, claims: [claim, ...s.claims] };
  });
}

export function unlockAccount(userId: string) {
  updateAccount(userId, (s) => ({ ...s, lockedAt: null, lockReason: null }));
}

/** Công cụ demo: lùi hạn trả của một đơn đang thuê để thử phí trễ hạn và quy trình mất đồ. */
export function simulateOverdue(userId: string, orderId: string, daysLate: number) {
  const now = Date.now();
  updateAccount(userId, (s) => {
    const o = s.orders.find((x) => x.id === orderId);
    if (!o || o.status !== "picked_up") return s;
    const dueAt = now - daysLate * 86_400_000 - 60_000;
    const moved = { ...o, dueAt, pickedUpAt: dueAt - o.days * 86_400_000 };
    return applyLost({ ...s, orders: s.orders.map((x) => (x.id === orderId ? moved : x)) }, now);
  });
}

export function topUp(amount: number) {
  update((s) => ({
    ...s,
    wallet: s.wallet + amount,
    txs: [{ id: uid(), at: Date.now(), type: "topup", amount, method: "wallet", note: "Nạp tiền ảo (demo)" }, ...s.txs],
  }));
}

export function buyMembership(method: PayMethod): { ok: boolean; error?: string } {
  const s = read();
  const now = Date.now();
  if (method === "wallet" && s.wallet < MEMBERSHIP.price) return { ok: false, error: "Số dư Ví RentNear không đủ." };
  const base = isMember(s, now) && s.memberUntil ? s.memberUntil : now;
  setState({
    ...s,
    wallet: method === "wallet" ? s.wallet - MEMBERSHIP.price : s.wallet,
    memberUntil: base + 30 * 86_400_000,
    memberRentalsLeft: s.memberRentalsLeft + MEMBERSHIP.freeRentals,
    txs: [
      { id: uid(), at: now, type: "membership", amount: -MEMBERSHIP.price, method, note: "Gói Hội viên 1 tháng" },
      ...s.txs,
    ],
  });
  return { ok: true };
}

export function resetDemo() {
  setState(initialState());
}

// ---------- Hiển thị ----------

export function formatTime(ts: number) {
  return new Date(ts).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });
}

export function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** Nhãn trạng thái, có tính đơn đặt trước chưa tới ngày nhận. */
export function statusLabel(o: Order, now: number) {
  return isReserved(o, now) ? "Đã đặt trước" : STATUS_LABEL[o.status];
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  paid: "Chờ lấy đồ",
  picked_up: "Đang thuê",
  returned: "Đã trả",
  cancelled: "Đã hủy",
  lost: "Coi như mất",
};

export const CLAIM_LABEL: Record<ClaimKind, string> = {
  light: "Hỏng nhẹ",
  heavy: "Hỏng nặng",
  lost: "Không trả đồ",
};
