import { connection, NextResponse } from "next/server";
import { demoSql, ensureTables, isObject, MAX_BODY, readOpsRow, saveOpsRow } from "@/db/demo-sync";

/** Dữ liệu bảo trì dùng chung của đội vận hành (kiểm tra đồ, phiếu sửa, báo lỗi ngăn tủ). */
export async function GET() {
  await connection();
  const sql = demoSql();
  if (!sql) return NextResponse.json({ enabled: false });
  try {
    await ensureTables(sql);
    return NextResponse.json({ enabled: true, ops: await readOpsRow(sql) });
  } catch (e) {
    console.error("sync ops GET", e);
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
  if (!isObject(body) || !isObject(body.data) || typeof body.updatedAt !== "number" || !Number.isFinite(body.updatedAt)) {
    return NextResponse.json({ enabled: true, error: "Thiếu dữ liệu" }, { status: 400 });
  }
  try {
    await ensureTables(sql);
    return NextResponse.json({ enabled: true, saved: await saveOpsRow(sql, body.data, Math.round(body.updatedAt)) });
  } catch (e) {
    console.error("sync ops PUT", e);
    return NextResponse.json({ enabled: true, error: "Không lưu được vào database" }, { status: 502 });
  }
}
