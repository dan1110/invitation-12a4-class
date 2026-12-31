// Khoá (mã hoá AES-256-GCM) ảnh trong tu-lieu-rieng để đưa lên kho công khai mà không ai xem được nếu không có chìa.
//  - 55 ảnh đã chọn: ảnh gốc ở tu-lieu-rieng/anh-dung (ảnh nhỏ thì dùng bản đang chiếu trên thiệp, vốn đã công khai)
//  - mọi ảnh khác trong chi-muc.json (bỏ trùng, bỏ video, bỏ thư mục dành cho món quà bất ngờ): khoá cả ảnh gốc lẫn ảnh nhỏ
// Ra: public/kho/*.bin (12 byte iv rồi dữ liệu+tag, đúng kiểu trình duyệt tự giải được) và src/content/kho-anh.json
// Chìa: ANH_KEY trong .env.local (không lên GitHub); cùng chìa đó phải có trên Vercel.  Chạy: node scripts/khoa-anh.mjs
import { createCipheriv, randomBytes } from "crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, appendFileSync, statSync } from "fs";
const T = "../tu-lieu-rieng", DICH = "public/kho", ENV = ".env.local";
let key = (existsSync(ENV) ? readFileSync(ENV, "utf8") : "").match(/^ANH_KEY=(.+)$/m)?.[1]?.trim();
if (!key) { key = randomBytes(32).toString("base64"); appendFileSync(ENV, `ANH_KEY=${key}\n`); console.log("Đã tạo chìa mới trong", ENV); }
const k = Buffer.from(key, "base64"); if (k.length !== 32) throw new Error("ANH_KEY phải là 32 byte base64");
const khoa = (src, out) => { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", k, iv), e = Buffer.concat([c.update(readFileSync(src)), c.final()]); writeFileSync(out, Buffer.concat([iv, e, c.getAuthTag()])); };
const duoiCua = (f) => f.split(".").pop().toLowerCase().replace("jpeg", "jpg");
rmSync(DICH, { recursive: true, force: true }); mkdirSync(DICH, { recursive: true });
const chieu = JSON.parse(readFileSync("src/content/chieu.json", "utf8"));
const chon = readdirSync(`${T}/anh-dung`).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort().map((f, i) => {
  const id = `c${String(i + 1).padStart(2, "0")}`; khoa(`${T}/anh-dung/${f}`, `${DICH}/${id}.bin`);
  return { id, duoi: duoiCua(f), kb: Math.round(statSync(`${T}/anh-dung/${f}`).size / 1024), nho: chieu[i]?.src ?? "" };
});
const cm = JSON.parse(readFileSync(`${T}/chi-muc.json`, "utf8")), dy = JSON.parse(readFileSync(`${T}/duyet.json`, "utf8")), pl = JSON.parse(readFileSync(`${T}/phan-loai.json`, "utf8"));
const THU_TU = ["tap-the", "di-hoc", "su-kien", "dam-cuoi", "vui", "ca-nhan", "ao-lop", "dia-diem"];
const hang = (key) => { const i = THU_TU.indexOf(nhomCua(key)); return i < 0 ? 99 : i; };
const nhomCua = (key) => { const n = pl[key]?.nhom; return THU_TU.includes(n) ? n : "khac"; };
const ds = Object.values(cm).filter((v) => !v.trung && v.loai === "anh" && dy[v.key]?.tt !== "duyet" && !v.file.normalize("NFC").includes("Kiều"))
  .sort((a, b) => hang(a.key) - hang(b.key) || a.key.localeCompare(b.key));
const khac = ds.map((v, i) => { const id = `a${String(i + 1).padStart(4, "0")}`; khoa(`${T}/${v.file}`, `${DICH}/${id}.bin`); khoa(`${T}/${v.nho}`, `${DICH}/${id}.n.bin`); return { id, duoi: duoiCua(v.file), kb: Math.round(statSync(`${T}/${v.file}`).size / 1024), nhom: nhomCua(v.key) }; });
writeFileSync("src/content/kho-anh.json", JSON.stringify({ chon, khac }));
const mb = (l) => Math.round(l.reduce((a, b) => a + b.kb, 0) / 1024);
console.log(`Đã khoá ${chon.length} ảnh chọn (${mb(chon)}MB) + ${khac.length} ảnh khác (${mb(khac)}MB).`, Object.entries(khac.reduce((o, x) => ((o[x.nhom] = (o[x.nhom] ?? 0) + 1), o), {})).map((x) => x.join(":")).join(" "));
