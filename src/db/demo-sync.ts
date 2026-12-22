import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Dữ liệu demo dùng chung giữa các máy, lưu trên Neon (Postgres).
 * Mỗi tài khoản khách là một dòng: hồ sơ (tên, SĐT) và toàn bộ trạng thái demo (ví, đơn, bồi thường) dạng JSON.
 * Dữ liệu bảo trì của đội vận hành là một dòng riêng. Ai lưu sau cùng (updated_at lớn hơn) thì được giữ.
 * Bảng tự tạo ở lần gọi đầu tiên, không cần chạy lệnh tạo bảng.
 */

export type AccountRow = { userId: string; profile: Record<string, unknown>; state: Record<string, unknown>; updatedAt: number };

let ready: Promise<void> | null = null;

export function demoSql(): NeonQueryFunction<false, false> | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  try {
    return neon(url);
  } catch (e) {
    console.error("DATABASE_URL không đúng định dạng chuỗi kết nối Postgres", e);
    return null;
  }
}

export function ensureTables(sql: NeonQueryFunction<false, false>) {
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS demo_accounts (
      user_id text PRIMARY KEY,
      profile jsonb NOT NULL,
      state jsonb NOT NULL,
      updated_at bigint NOT NULL
    )`;
    await sql`CREATE INDEX IF NOT EXISTS demo_accounts_phone ON demo_accounts ((profile->>'phone'))`;
    await sql`CREATE TABLE IF NOT EXISTS demo_ops (
      id text PRIMARY KEY,
      data jsonb NOT NULL,
      updated_at bigint NOT NULL
    )`;
  })().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

type Row = { user_id: string; profile: Record<string, unknown>; state: Record<string, unknown>; updated_at: string | number };

const toAccount = (r: Row): AccountRow => ({ userId: r.user_id, profile: r.profile, state: r.state, updatedAt: Number(r.updated_at) });

export async function listAccounts(sql: NeonQueryFunction<false, false>) {
  const rows = (await sql`SELECT user_id, profile, state, updated_at FROM demo_accounts ORDER BY updated_at DESC LIMIT 1000`) as Row[];
  return rows.map(toAccount);
}

export async function accountByPhone(sql: NeonQueryFunction<false, false>, phone: string) {
  const rows = (await sql`SELECT user_id, profile, state, updated_at FROM demo_accounts WHERE profile->>'phone' = ${phone} ORDER BY updated_at DESC LIMIT 1`) as Row[];
  return rows[0] ? toAccount(rows[0]) : null;
}

/** Lưu nếu bản gửi lên mới hơn bản trên máy chủ. Trả về true nếu đã lưu. */
export async function saveAccount(sql: NeonQueryFunction<false, false>, a: AccountRow) {
  const rows = await sql`
    INSERT INTO demo_accounts (user_id, profile, state, updated_at)
    VALUES (${a.userId}, ${JSON.stringify(a.profile)}::jsonb, ${JSON.stringify(a.state)}::jsonb, ${a.updatedAt})
    ON CONFLICT (user_id) DO UPDATE
      SET profile = EXCLUDED.profile, state = EXCLUDED.state, updated_at = EXCLUDED.updated_at
      WHERE demo_accounts.updated_at < EXCLUDED.updated_at
    RETURNING user_id`;
  return rows.length > 0;
}

export async function readOpsRow(sql: NeonQueryFunction<false, false>) {
  const rows = (await sql`SELECT data, updated_at FROM demo_ops WHERE id = 'ops'`) as { data: Record<string, unknown>; updated_at: string | number }[];
  return rows[0] ? { data: rows[0].data, updatedAt: Number(rows[0].updated_at) } : null;
}

export async function saveOpsRow(sql: NeonQueryFunction<false, false>, data: Record<string, unknown>, updatedAt: number) {
  const rows = await sql`
    INSERT INTO demo_ops (id, data, updated_at) VALUES ('ops', ${JSON.stringify(data)}::jsonb, ${updatedAt})
    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at
      WHERE demo_ops.updated_at < EXCLUDED.updated_at
    RETURNING id`;
  return rows.length > 0;
}

/** Giới hạn kích thước một lần gửi (ảnh đã được bỏ ở trình duyệt trước khi gửi). */
export const MAX_BODY = 600_000;

export function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
