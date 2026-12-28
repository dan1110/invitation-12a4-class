import { kho, coKho } from "@/lib/kho";
import { laBtc } from "@/lib/btc";
import { json, sach } from "@/lib/may";
import { K, GIAI_BAU, baoTin, chuTin, danhSach, hienNgay, moBinhChon, type DiemDanh, type Phieu, type GiaiBau } from "@/lib/du-lieu";

export const dynamic = "force-dynamic";
export async function GET() {
  if (!(await laBtc())) return json({ loi: "Cần đăng nhập BTC" }, 401);
  if (!coKho()) return json({ loi: "Chưa nối kho dữ liệu" }, 503);
  const phieu = {} as Record<GiaiBau, Record<string, Phieu>>;
  for (const g of Object.keys(GIAI_BAU) as GiaiBau[]) phieu[g] = await kho.hall<Phieu>(K.phieu(g));
  return json({ rsvp: await kho.hall<DiemDanh>(K.rsvp), hienNgay: await hienNgay(), phieu, mo: await moBinhChon(), ds: await danhSach() });
}
export async function POST(q: Request) {
  if (!(await laBtc())) return json({ loi: "Cần đăng nhập BTC" }, 401);
  if (!coKho()) return json({ loi: "Chưa nối kho dữ liệu" }, 503);
  const b = (await q.json().catch(() => ({}))) as Record<string, unknown>, id = sach(b.id, 80);
  switch (b.viec) {
    case "hien": case "an": { const x = await kho.hget<DiemDanh>(K.rsvp, id); if (!x) return json({ loi: "Không thấy" }, 404); await kho.hset(K.rsvp, id, { ...x, ln: b.viec });
      await baoTin(`rsvp:${id}`, chuTin(x), b.viec === "hien" ? x.loi : undefined); break; }
    case "hienngay": await kho.hset(K.caidat, "hienngay", b.mo === true); break;
    case "xoa-rsvp": await kho.hdel(K.rsvp, id); await kho.hdel("tin", `rsvp:${id}`); break;
    case "xoa-phieu": { const g = b.giai as GiaiBau; if (!(g in GIAI_BAU)) return json({ loi: "Giải lạ" }, 400); await kho.hdel(K.phieu(g), id); break; }
    case "binhchon": await kho.hset(K.caidat, "binhchon", b.mo === true); break;
    case "danhsach": { const ds = [...new Set(String(b.ds ?? "").split(/\r?\n|,/).map((t) => sach(t, 60)).filter(Boolean))].slice(0, 200); await kho.hset(K.caidat, "danhsach", ds); break; }
    default: return json({ loi: "Việc lạ" }, 400);
  }
  return json({ ok: true });
}
