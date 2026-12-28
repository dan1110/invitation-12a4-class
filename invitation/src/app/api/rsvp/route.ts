import { kho, coKho } from "@/lib/kho";
import { maMay, json, sach, ipCua } from "@/lib/may";
import { K, danhSach, baoTin, hienNgay, chuTin, type DiemDanh, type TrangThai } from "@/lib/du-lieu";

export const dynamic = "force-dynamic";
const TT: TrangThai[] = ["co", "chua", "vang"];

/** Lấy lại câu trả lời trước đó của máy này để sửa */
export async function GET() {
  if (!coKho()) return json({ loi: "Chưa nối kho dữ liệu" }, 503);
  const m = await maMay(); const c = await kho.hget<DiemDanh>(K.rsvp, m.id); return m.ganVao(json({ cua: c && { ten: c.ten, tt: c.tt, cung: c.cung, loi: c.loi }, ds: await danhSach() }));
}
export async function POST(q: Request) {
  if (!coKho()) return json({ loi: "Chưa nối kho dữ liệu" }, 503);
  const b = (await q.json().catch(() => ({}))) as Record<string, unknown>, m = await maMay();
  if (!(await kho.han(`rsvp:${ipCua(q.headers)}`, 40, 3600))) return json({ loi: "Gửi nhiều quá, đợi chút nha." }, 429);
  const ten = sach(b.ten, 60), tt = TT.includes(b.tt as TrangThai) ? (b.tt as TrangThai) : null, cung = Math.max(0, Math.min(9, Math.floor(Number(b.cung) || 0)));
  if (!ten || !tt) return json({ loi: "Thiếu tên hoặc chưa chọn có mặt hay không." }, 400);
  const cu = await kho.hget<DiemDanh>(K.rsvp, m.id), loi = sach(b.loi, 300);
  const ln: DiemDanh["ln"] = !loi ? undefined : cu?.loi === loi && cu.ln ? cu.ln : (await hienNgay()) ? "hien" : "cho";
  const d: DiemDanh = { ten, tt, cung: tt === "vang" ? 0 : cung, loi, luc: new Date().toISOString(), ln };
  await kho.hset(K.rsvp, m.id, d);
  await baoTin(`rsvp:${m.id}`, chuTin(d), ln === "hien" ? loi : undefined);
  const { ln: _, ...ra } = d; return m.ganVao(json({ ok: true, cua: ra, choDuyet: ln === "cho" }));
}
