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
  // cùng một ảnh có nhiều bản (Facebook, file rar): lấy bản nhiều điểm ảnh nhất
  const ban = Object.values(I).filter((v) => v.key === key || v.trung === key).sort((a, c) => c.w * c.h - a.w * a.h)[0];
  const b = await sharp(await sharp(D + ban.file).rotate().toBuffer()).rotate(Q[key].xoay || 0).toBuffer(), m = await sharp(b).metadata();
  const w = Math.min(m.width, Math.round(m.height * 4 / 3)), h = Math.min(m.height, Math.round(m.width * 3 / 4));
  await sharp(b).extract({ left: Math.round((m.width - w) * x), top: Math.round((m.height - h) / 2), width: w, height: h }).resize(1200, 900, { withoutEnlargement: true }).jpeg({ quality: 82, mozjpeg: true }).toFile(f);
  console.log(ten, ban.w + "x" + ban.h, Math.round(fs.statSync(f).size / 1024) + "KB");
}

// SLIDE CẢM ƠN: mọi ảnh đã bấm "Dùng", không cắt, cạnh dài 1280, không EXIF. Ghi danh sách vào src/content/chieu.json
const C = "public/media/chieu/", TT = { rar: 0, "group-anh": 1, chat: 2 };
fs.rmSync(C, { recursive: true, force: true }); fs.mkdirSync(C, { recursive: true });
const dung = Object.keys(Q).filter((k) => Q[k].tt === "duyet" && I[k]?.loai === "anh").sort((a, b) => (TT[I[a].nguon] ?? 9) - (TT[I[b].nguon] ?? 9) || Q[a].luc.localeCompare(Q[b].luc));
const chieu = [];
for (const [n, key] of dung.entries()) {
  const ban = Object.values(I).filter((v) => v.key === key || v.trung === key).sort((a, c) => c.w * c.h - a.w * a.h)[0];
  const b = await sharp(await sharp(D + ban.file).rotate().toBuffer()).rotate(Q[key].xoay || 0).resize(1280, 1280, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  const m = await sharp(b).metadata(), ten = `s${String(n + 1).padStart(2, "0")}.jpg`; fs.writeFileSync(C + ten, b); chieu.push({ src: `/media/chieu/${ten}`, w: m.width, h: m.height });
}
fs.writeFileSync("src/content/chieu.json", JSON.stringify(chieu, null, 1));
console.log("slide:", chieu.length, "tấm,", Math.round(chieu.reduce((t, x) => t + fs.statSync("public" + x.src).size, 0) / 1024) + "KB");
process.exit(loi);
