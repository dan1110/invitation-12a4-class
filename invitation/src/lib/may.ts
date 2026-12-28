import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/** Mỗi máy một mã ngẫu nhiên (cookie HttpOnly), để sửa lại câu trả lời của chính mình và chặn bầu dồn phiếu. */
export async function maMay() {
  const c = await cookies(); let id = c.get("may12a4")?.value;
  const moi = !id || !/^[0-9a-f-]{36}$/.test(id); if (moi) id = randomUUID();
  return { id: id!, ganVao: (r: NextResponse) => { if (moi) r.cookies.set("may12a4", id!, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365, path: "/" }); return r; } };
}
export const json = (d: unknown, status = 200) => NextResponse.json(d, { status, headers: { "Cache-Control": "no-store" } });
/** Gọn chữ người dùng gõ: bỏ ký tự điều khiển, gộp khoảng trắng, cắt độ dài */
export const sach = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/[ \t]+/g, " ").trim().slice(0, max);
/** So tên không phân biệt hoa thường, dấu cách thừa */
export const khoaTen = (t: string) => t.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
export const ipCua = (h: Headers) => (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "may";
