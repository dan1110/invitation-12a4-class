import { NextResponse } from "next/server";
import { BTC_COOKIE, dungMk, theBtc } from "@/lib/btc";
import { kho } from "@/lib/kho";
import { ipCua } from "@/lib/may";

export async function POST(q: Request) {
  const f = await q.formData(), u = new URL(f.get("ve") === "/images" ? "/images" : "/btc", q.url); // từ trang ảnh thì quay lại trang ảnh
  if (!(await kho.han(`btcvao:${ipCua(q.headers)}`, 10, 900).catch(() => true))) { u.searchParams.set("sai", "nhieu"); return NextResponse.redirect(u, 303); }
  if (!dungMk(String(f.get("mk") ?? ""))) { u.searchParams.set("sai", "1"); return NextResponse.redirect(u, 303); }
  const r = NextResponse.redirect(u, 303);
  r.cookies.set(BTC_COOKIE, theBtc(process.env.ADMIN_PASSWORD!), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 30, path: "/" });
  return r;
}
