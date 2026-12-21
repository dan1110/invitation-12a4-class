// Đưa ảnh ĐÃ DUYỆT vào web (public/media/anh). Từ chối ảnh chưa bấm "Dùng". Ảnh xuất ra không còn EXIF/GPS.
// Bỏ duyệt một tấm rồi chạy lại: script báo lỗi và xoá bản đã xuất của tấm đó.
import sharp from "sharp"; import fs from "fs";
const D = "tu-lieu-rieng/", O = "public/media/anh/", r = (f) => JSON.parse(fs.readFileSync(D + f)), Q = r("duyet.json"), I = r("chi-muc.json");
const CHON = { // x: điểm bắt đầu cắt theo chiều ngang (0–1), bỏ trống = giữa
  p1: { key: "group-anh-1982874778740372" }, p2: { key: "group-anh-1982874812073702" }, p3: { key: "group-anh-1982874755407041" }, p4: { key: "chat-951519254434773" },
  p5: { key: "group-anh-625650880961718", x: 0.7 }, p6: { key: "group-anh-1068210493540143" }, p7: { key: "chat-1657843159047203" }, p8: { key: "chat-1420488110255279" },
};
fs.mkdirSync(O, { recursive: true }); let loi = 0;
for (const [ten, { key, x = 0.5 }] of Object.entries(CHON)) {
  const f = `${O}${ten}.jpg`; if (Q[key]?.tt !== "duyet") { fs.rmSync(f, { force: true }); console.log("CHƯA DUYỆT, bỏ qua", ten, key); loi = 1; continue; }
  const b = await sharp(await sharp(D + I[key].file).rotate().toBuffer()).rotate(Q[key].xoay || 0).toBuffer(), m = await sharp(b).metadata();
  const w = Math.min(m.width, Math.round(m.height * 4 / 3)), h = Math.min(m.height, Math.round(m.width * 3 / 4));
  await sharp(b).extract({ left: Math.round((m.width - w) * x), top: Math.round((m.height - h) / 2), width: w, height: h }).resize(1200, 900, { withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(f);
  console.log(ten, I[key].w + "x" + I[key].h, Math.round(fs.statSync(f).size / 1024) + "KB");
}
process.exit(loi);
