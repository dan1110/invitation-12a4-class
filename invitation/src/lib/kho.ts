import fs from "fs";
import path from "path";
import { createClient } from "redis";

/** KHO DỮ LIỆU. Trên Vercel dùng Redis (biến REDIS_URL do Vercel tự thêm khi nối database; loại Upstash REST cũng được).
 *  Chạy trên máy mà chưa có Redis thì lưu tạm vào invitation/.data/kho.json (không đưa lên git). */
const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const TCP = process.env.REDIS_URL;
export const coKho = () => !!TCP || !!(URL_ && TOKEN) || !process.env.VERCEL;

type Tcp = ReturnType<typeof createClient>;
const g = globalThis as unknown as { __kho?: Promise<Tcp> };
function ketNoi() {
  g.__kho ??= (async () => { const c = createClient({ url: TCP, socket: { connectTimeout: 5000, reconnectStrategy: (n) => Math.min(n * 200, 2000) } }); c.on("error", () => {}); await c.connect(); return c; })().catch((e) => { g.__kho = undefined; throw e; });
  return g.__kho;
}

type Cmd = (string | number)[];
async function redis(cmd: Cmd): Promise<unknown> {
  const r = await fetch(URL_!, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd.map(String)), cache: "no-store" });
  const j = (await r.json()) as { result?: unknown; error?: string };
  if (!r.ok || j.error) throw new Error(j.error ?? `Redis ${r.status}`);
  return j.result;
}

// ---- bản lưu file cho máy mình ----
const F = path.join(process.cwd(), ".data", "kho.json");
type Mem = Record<string, Record<string, string> | { n: number; het: number }>;
const doc = (): Mem => { try { return JSON.parse(fs.readFileSync(F, "utf8")); } catch { return {}; } };
const ghi = (m: Mem) => { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F + ".tam", JSON.stringify(m, null, 1)); fs.renameSync(F + ".tam", F); };
const hash = (m: Mem, k: string) => ((m[k] ??= {}) as Record<string, string>);

async function chay(cmd: Cmd): Promise<unknown> {
  if (TCP) return (await ketNoi()).sendCommand(cmd.map(String));
  if (URL_ && TOKEN) return redis(cmd);
  if (process.env.VERCEL) throw new Error("Chưa nối kho dữ liệu");
  const m = doc(), [op, k, ...a] = cmd.map(String);
  switch (op) {
    case "HSET": { const h = hash(m, k); for (let i = 0; i < a.length; i += 2) h[a[i]] = a[i + 1]; ghi(m); return 1; }
    case "HGET": return (m[k] as Record<string, string> | undefined)?.[a[0]] ?? null;
    case "HGETALL": return Object.entries((m[k] as Record<string, string>) ?? {}).flat();
    case "HDEL": { const h = hash(m, k); a.forEach((f) => delete h[f]); ghi(m); return 1; }
    case "DEL": delete m[k]; ghi(m); return 1;
    case "INCR": { const now = Date.now(), c = m[k] as { n: number; het: number } | undefined; const v = c && c.het > now ? c : { n: 0, het: now + 3_600_000 }; v.n++; m[k] = v; ghi(m); return v.n; }
    case "EXPIRE": { const c = m[k] as { n: number; het: number } | undefined; if (c) { c.het = Date.now() + Number(a[0]) * 1000; ghi(m); } return 1; }
  }
  throw new Error("Lệnh lạ " + op);
}

export const kho = {
  hset: (k: string, f: string, v: unknown) => chay(["HSET", k, f, JSON.stringify(v)]),
  async hget<T>(k: string, f: string) { const v = (await chay(["HGET", k, f])) as string | null; return v ? (JSON.parse(v) as T) : null; },
  async hall<T>(k: string) { const a = ((await chay(["HGETALL", k])) as string[]) ?? []; const o: Record<string, T> = {}; for (let i = 0; i < a.length; i += 2) { try { o[a[i]] = JSON.parse(a[i + 1]) as T; } catch { /* bỏ dòng hỏng */ } } return o; },
  hdel: (k: string, f: string) => chay(["HDEL", k, f]),
  del: (k: string) => chay(["DEL", k]),
  /** Đếm số lần trong một khoảng; vượt gioiHan thì trả false */
  async han(k: string, gioiHan: number, giay: number) { const n = Number(await chay(["INCR", `han:${k}`])); if (n === 1) await chay(["EXPIRE", `han:${k}`, giay]); return n <= gioiHan; },
};
