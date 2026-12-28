import { kho, coKho } from "@/lib/kho";
import { json } from "@/lib/may";
import type { Tin } from "@/lib/du-lieu";

export const dynamic = "force-dynamic";
/** ?sau=<thời điểm> lấy tin mới hơn; không có thì lấy 3 tin gần nhất trong 2 ngày */
export async function GET(q: Request) {
  if (!coKho()) return json({ ds: [] });
  const sau = new URL(q.url).searchParams.get("sau") ?? "", all = Object.values(await kho.hall<Tin>("tin")).sort((a, b) => a.luc.localeCompare(b.luc));
  const ds = sau ? all.filter((t) => t.luc > sau) : all.filter((t) => Date.now() - Date.parse(t.luc) < 172_800_000).slice(-3);
  return json({ ds: ds.slice(-8), bay: new Date().toISOString() });
}
