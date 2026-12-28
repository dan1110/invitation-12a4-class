import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/** Trang quản lý BTC: mật khẩu riêng ADMIN_PASSWORD. Trên Vercel thiếu mật khẩu thì khoá hẳn; trên máy mình thì mở. */
export const BTC_COOKIE = "btc12a4";
export const theBtc = (mk: string) => createHmac("sha256", mk).update("btc-lop-12a4").digest("hex");
const bang = (a: string, b: string) => { const x = createHmac("sha256", "so").update(a).digest(), y = createHmac("sha256", "so").update(b).digest(); return timingSafeEqual(x, y); };
export async function laBtc() {
  const mk = process.env.ADMIN_PASSWORD;
  if (!mk) return !process.env.VERCEL;
  return bang((await cookies()).get(BTC_COOKIE)?.value ?? "", theBtc(mk));
}
export const dungMk = (mk: string) => { const that = process.env.ADMIN_PASSWORD; return !!that && bang(mk, that); };
