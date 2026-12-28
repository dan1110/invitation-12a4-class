// Trang duyệt ảnh, CHỈ chạy trên máy này: node scripts/duyet.mjs → http://localhost:4125
// Không thuộc website, không đụng tới public/. Quyết định lưu ở tu-lieu-rieng/duyet.json
import http from "http"; import fs from "fs"; import path from "path";
const D = path.resolve("tu-lieu-rieng"), Q = path.join(D, "duyet.json"), PORT = 4125, HOSTS = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
const read = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : d), T = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".mp4": "video/mp4", ".mov": "video/quicktime" };
const page = path.join(path.dirname(new URL(import.meta.url).pathname), "duyet.html");
http.createServer((q, s) => {
  const end = (c, b = "", t = "text/plain; charset=utf-8") => { s.writeHead(c, { "content-type": t, "cache-control": "no-store", "x-robots-tag": "noindex" }); s.end(b); };
  if (!HOSTS.includes(q.headers.host)) return end(403);
  const u = new URL(q.url, "http://localhost");
  if (q.method === "POST" && u.pathname === "/luu") {
    if (!HOSTS.some((h) => q.headers.origin === `http://${h}`)) return end(403);
    let b = ""; q.on("data", (d) => { b += d; if (b.length > 2e6) q.destroy(); }).on("end", () => {
      try { const m = JSON.parse(b), o = read(Q, {}), idx = read(path.join(D, "chi-muc.json"), {});
        for (const [k, v] of Object.entries(m)) { if (!Object.hasOwn(idx, k)) continue; if (v === null) delete o[k]; else if (["duyet", "bo", "sau"].includes(v.tt)) o[k] = { tt: v.tt, xoay: [0, 90, 180, 270].includes(v.xoay) ? v.xoay : 0, luc: new Date().toISOString() }; }
        fs.writeFileSync(Q + ".tam", JSON.stringify(o, null, 1)); fs.renameSync(Q + ".tam", Q); end(200, "ok"); } catch { end(400); } }); return;
  }
  if (q.method !== "GET") return end(405);
  if (u.pathname === "/") return end(200, fs.readFileSync(page), "text/html; charset=utf-8");
  if (u.pathname === "/du-lieu") { const p = read(path.join(D, "phan-loai.json"), {}), a = Object.values(read(path.join(D, "chi-muc.json"), {})).filter((x) => !x.trung).map(({ hash, ...x }) => ({ ...x, nhom: p[x.key]?.nhom ?? "chua-xem", goiy: !!p[x.key]?.goiy })); return end(200, JSON.stringify({ a, q: read(Q, {}) }), "application/json"); }
  if (u.pathname.startsWith("/tep/")) {
    let f; try { f = path.resolve(D, decodeURIComponent(u.pathname.slice(5))); } catch { return end(400); } const t = T[path.extname(f)]; if (!f.startsWith(D + path.sep) || !t || !fs.existsSync(f)) return end(404);
    const n = fs.statSync(f).size, r = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? ""), a = r ? +r[1] : 0, z = r && r[2] ? Math.min(+r[2], n - 1) : n - 1; if (a > z) return end(416);
    s.writeHead(r ? 206 : 200, { "content-type": t, "content-length": z - a + 1, "accept-ranges": "bytes", "cache-control": "private, max-age=3600", ...(r && { "content-range": `bytes ${a}-${z}/${n}` }) }); return fs.createReadStream(f, { start: a, end: z }).pipe(s);
  }
  end(404);
}).listen(PORT, "127.0.0.1", () => console.log(`Trang duyệt: http://localhost:${PORT}`));
