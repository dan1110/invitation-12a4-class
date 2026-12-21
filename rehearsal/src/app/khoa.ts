import { createHmac, timingSafeEqual } from "crypto";
export const COOKIE = "vao12a4";
export const the = (mk: string) => createHmac("sha256", mk).update("vao-lop-12a4").digest("hex");
export const giong = (a: string, b: string) => { const x = createHmac("sha256", "so").update(a).digest(), y = createHmac("sha256", "so").update(b).digest(); return timingSafeEqual(x, y); };
