import { laBtc } from "@/lib/btc";
import { KHO } from "@/lib/anh";

/** Đưa chìa mở ảnh và danh sách ảnh khoá, chỉ cho ai đã nhập mật khẩu BTC. */
export async function GET() {
  if (!(await laBtc())) return Response.json({ loi: "Cần mật khẩu" }, { status: 401 });
  if (!process.env.ANH_KEY) return Response.json({ loi: "Chưa cài ANH_KEY trên máy chủ" }, { status: 500 });
  return Response.json({ k: process.env.ANH_KEY, khac: KHO.khac }, { headers: { "Cache-Control": "private, no-store" } });
}
