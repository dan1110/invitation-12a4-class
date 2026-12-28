import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, giong, the } from "@/app/khoa";

/** Cổng mật khẩu cho TOÀN BỘ web, kể cả ảnh và video.
 *  Trên Vercel mà quên đặt SITE_PASSWORD thì khoá luôn, không mở toang. Trên máy mình không đặt thì vào thẳng. */
export function proxy(q: NextRequest) {
  const mk = process.env.SITE_PASSWORD;
  if (!mk) return process.env.VERCEL ? new NextResponse("Trang đang khoá.", { status: 503 }) : NextResponse.next();
  const p = q.nextUrl.pathname; if (p === "/vao" || p === "/vao/gui") return NextResponse.next();
  if (giong(q.cookies.get(COOKIE)?.value ?? "", the(mk))) return NextResponse.next();
  if (!q.headers.get("accept")?.includes("text/html")) return new NextResponse(null, { status: 401 });
  const u = q.nextUrl.clone(); u.pathname = "/vao"; u.search = p === "/" ? "" : `?toi=${encodeURIComponent(p)}`; return NextResponse.redirect(u);
}
export const config = { matcher: ["/((?!_next/static).*)"] };
