import { NextResponse } from "next/server";
import { COOKIE, giong, the } from "@/app/khoa";
export async function POST(q: Request) {
  const f = await q.formData().catch(() => null), mk = process.env.SITE_PASSWORD, t = String(f?.get("toi") ?? ""), toi = /^\/[a-z0-9][a-z0-9/-]*$/i.test(t) ? t : "/duyet";
  const di = (l: string) => new NextResponse(null, { status: 303, headers: { Location: l } });
  if (!mk || !giong(String(f?.get("mk") ?? "").trim(), mk)) { await new Promise((r) => setTimeout(r, 800)); return di(`/vao?sai=1&toi=${encodeURIComponent(toi)}`); }
  const r = di(toi); r.cookies.set(COOKIE, the(mk), { httpOnly: true, sameSite: "lax", secure: !!process.env.VERCEL, path: "/", maxAge: 60 * 60 * 24 * 60 }); return r;
}
