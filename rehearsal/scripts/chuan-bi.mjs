// Làm ảnh nhỏ + khung hình video + dò trùng, chỉ trong tu-lieu-rieng. Chạy lại chỉ xử lý tệp mới.
import sharp from "sharp"; import fs from "fs"; import { execFile } from "child_process"; import { promisify } from "util";
const run = promisify(execFile), D = "tu-lieu-rieng", T = `${D}/nho`, C = `${D}/chi-muc.json`;
fs.mkdirSync(T, { recursive: true });
const cu = fs.existsSync(C) ? JSON.parse(fs.readFileSync(C)) : {}, ra = {};
const all = ["group-anh", "group-video", "chat", "rar"].flatMap((s) => { const f = `${D}/manifest-${s}.json`; return fs.existsSync(f) ? Object.values(JSON.parse(fs.readFileSync(f))).filter((x) => x.taive === "xong") : []; });
const hash = async (b) => { const g = await sharp(b).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer(); let h = ""; for (let y = 0; y < 8; y++) { let v = 0; for (let x = 0; x < 8; x++) v = v * 2 + (g[y * 9 + x] > g[y * 9 + x + 1] ? 1 : 0); h += v.toString(16).padStart(2, "0"); } return h; };
async function lam(x) {
  const key = `${x.nguon}-${x.id}`, nho = `nho/${key}.jpg`;
  if (cu[key] && fs.existsSync(`${D}/${nho}`)) { ra[key] = { ...cu[key], ngay: x.ngay ?? cu[key].ngay }; return; }
  let src = `${D}/${x.file}`, giay = null, w, h;
  try {
    if (x.loai === "video") {
      const j = JSON.parse((await run("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=width,height", "-of", "json", src])).stdout);
      giay = Math.round(+j.format.duration * 10) / 10; const s = j.streams.find((q) => q.width) ?? {}; w = s.width; h = s.height;
      const tmp = `${D}/${nho}.png`; await run("ffmpeg", ["-v", "error", "-y", "-ss", String(giay * 0.3), "-i", src, "-frames:v", "1", tmp]); src = tmp;
    } else { const m = await sharp(src).metadata(); w = m.width; h = m.height; }
    const buf = await sharp(src).rotate().resize(480, 480, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 76 }).toBuffer();
    fs.writeFileSync(`${D}/${nho}`, buf); ra[key] = { key, id: x.id, nguon: x.nguon, loai: x.loai, file: x.file, nho, w, h, giay, bytes: x.bytes, ngay: x.ngay, link: x.link, hash: await hash(buf) };
    if (x.loai === "video") fs.unlinkSync(src);
  } catch (e) { console.log("hỏng", key, String(e.message).slice(0, 100)); }
}
const q = [...all]; await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await lam(q.shift()); }));
// trùng: lệch ≤3/64 bit, giữ tệp lớn nhất làm bản chính
const bit = (a, b) => { let n = 0; for (let i = 0; i < 16; i += 2) { let v = parseInt(a.slice(i, i + 2), 16) ^ parseInt(b.slice(i, i + 2), 16); while (v) { n += v & 1; v >>= 1; } } return n; };
const giu = (x) => (cu[x.key] && !cu[x.key].trung ? 1 : 0); // bản chính lần trước giữ nguyên để không mất lựa chọn đã duyệt
const v = Object.values(ra).sort((a, b) => giu(b) - giu(a) || (b.w * b.h || 0) - (a.w * a.h || 0) || b.bytes - a.bytes), chinh = [];
for (const x of v) { const g = chinh.find((c) => c.loai === x.loai && Math.abs(c.w / c.h - x.w / x.h) < 0.03 && (x.loai === "anh" || Math.abs(c.giay - x.giay) < 0.5) && bit(c.hash, x.hash) <= 3); x.trung = g ? g.key : null; if (!g) chinh.push(x); }
fs.writeFileSync(C + ".tam", JSON.stringify(ra, null, 1)); fs.renameSync(C + ".tam", C); console.log("tổng", v.length, "khác nhau", chinh.length, "trùng", v.length - chinh.length);
