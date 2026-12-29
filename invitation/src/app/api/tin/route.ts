import { kho, coKho } from "@/lib/kho";
import { json } from "@/lib/may";
import type { Tin } from "@/lib/du-lieu";

export const dynamic = "force-dynamic";
/** Toàn bộ tin (tối đa 60, mới nhất trước) để thiệp cho nhảy lần lượt, hết vòng thì quay lại */
export async function GET() {
  if (!coKho()) return json({ ds: [] });
  return json({ ds: Object.values(await kho.hall<Tin>("tin")).sort((a, b) => b.luc.localeCompare(a.luc)) });
}
