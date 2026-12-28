import { kho, coKho } from "@/lib/kho";
import { maMay, json, sach, khoaTen } from "@/lib/may";
import { K, GIAI_BAU, baoTin, danhSach, moBinhChon, type GiaiBau, type Phieu } from "@/lib/du-lieu";

export const dynamic = "force-dynamic";
/** Mỗi máy một phiếu mỗi giải (bầu lại thì đổi phiếu cũ), và mỗi tên người bầu chỉ dùng được trên một máy. */
export async function GET() {
  if (!coKho()) return json({ loi: "Chưa nối kho dữ liệu" }, 503);
  const m = await maMay(), cua: Partial<Record<GiaiBau, string>> = {};
  for (const g of Object.keys(GIAI_BAU) as GiaiBau[]) { const p = await kho.hget<Phieu>(K.phieu(g), m.id); if (p) cua[g] = p.chon; }
  return m.ganVao(json({ mo: await moBinhChon(), ds: await danhSach(), cua }));
}
export async function POST(q: Request) {
  if (!coKho()) return json({ loi: "Chưa nối kho dữ liệu" }, 503);
  if (!(await moBinhChon())) return json({ loi: "Bình chọn chưa mở. Đêm tiệc BTC mới mở nha." }, 403);
  const b = (await q.json().catch(() => ({}))) as Record<string, unknown>, m = await maMay();
  const g = b.giai as GiaiBau, nguoiBau = sach(b.nguoiBau, 60), chon = sach(b.chon, 60);
  if (!(g in GIAI_BAU) || !nguoiBau || !chon) return json({ loi: "Ghi tên bạn và chọn một người nha." }, 400);
  if (!(await kho.han(`bau:${m.id}`, 20, 3600))) return json({ loi: "Bấm nhiều quá rồi." }, 429);
  const ds = await danhSach();
  if (ds.length) { const co = new Set(ds.map(khoaTen)); if (!co.has(khoaTen(chon))) return json({ loi: "Chọn người trong danh sách lớp nha." }, 400); }
  if (khoaTen(chon) === khoaTen(nguoiBau)) return json({ loi: "Tự bầu cho mình là phí phiếu đó." }, 400);
  const all = await kho.hall<Phieu>(K.phieu(g)), trung = Object.entries(all).find(([may, p]) => may !== m.id && khoaTen(p.nguoiBau) === khoaTen(nguoiBau));
  if (trung) return json({ loi: "Tên này đã bầu trên máy khác rồi. Nhầm thì nhắn BTC nha." }, 409);
  await kho.hset(K.phieu(g), m.id, { nguoiBau, chon, luc: new Date().toISOString() } satisfies Phieu);
  await baoTin(`bau:${g}:${m.id}`, `Vừa có phiếu cho ${GIAI_BAU[g]}`);
  return m.ganVao(json({ ok: true }));
}
