import { connection, NextResponse } from "next/server";
import { accountByPhone, demoSql, ensureTables, isObject, listAccounts, MAX_BODY, saveAccount } from "@/db/demo-sync";

/**
 * GET  /api/sync/accounts            tất cả tài khoản demo (cho trang quản trị và tính ngăn tủ còn trống)
 * GET  /api/sync/accounts?phone=09…  một tài khoản theo số điện thoại (đăng nhập trên máy khác)
 * PUT  /api/sync/accounts            lưu một tài khoản nếu mới hơn bản trên máy chủ
 * Chưa có DATABASE_URL thì trả về { enabled: false } và web tiếp tục lưu trên trình duyệt như cũ.
 */
export async function GET(request: Request) {
  await connection();
  const sql = demoSql();
  if (!sql) return NextResponse.json({ enabled: false });
  try {
    await ensureTables(sql);
    const phone = new URL(request.url).searchParams.get("phone");
    if (phone !== null) {
      if (!/^0\d{9}$/.test(phone)) return NextResponse.json({ enabled: true, error: "Số điện thoại không hợp lệ" }, { status: 400 });
      return NextResponse.json({ enabled: true, account: await accountByPhone(sql, phone) });
    }
    return NextResponse.json({ enabled: true, accounts: await listAccounts(sql) });
  } catch (e) {
    console.error("sync accounts GET", e);
    return NextResponse.json({ enabled: true, error: "Không đọc được database" }, { status: 502 });
  }
}

export async function PUT(request: Request) {
  await connection();
  const sql = demoSql();
  if (!sql) return NextResponse.json({ enabled: false });
  const text = await request.text();
  if (text.length > MAX_BODY) return NextResponse.json({ enabled: true, error: "Dữ liệu quá lớn" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ enabled: true, error: "Sai định dạng" }, { status: 400 });
  }
  if (
    !isObject(body) ||
    typeof body.userId !== "string" ||
    !/^[\w-]{1,64}$/.test(body.userId) ||
    !isObject(body.profile) ||
    typeof body.profile.phone !== "string" ||
    typeof body.profile.name !== "string" ||
    !isObject(body.state) ||
    typeof body.updatedAt !== "number" ||
    !Number.isFinite(body.updatedAt)
  ) {
    return NextResponse.json({ enabled: true, error: "Thiếu thông tin tài khoản" }, { status: 400 });
  }
  try {
    await ensureTables(sql);
    const saved = await saveAccount(sql, {
      userId: body.userId,
      profile: body.profile,
      state: body.state,
      updatedAt: Math.round(body.updatedAt),
    });
    return NextResponse.json({ enabled: true, saved });
  } catch (e) {
    console.error("sync accounts PUT", e);
    return NextResponse.json({ enabled: true, error: "Không lưu được vào database" }, { status: 502 });
  }
}
