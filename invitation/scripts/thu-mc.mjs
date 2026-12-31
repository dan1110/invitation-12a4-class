// Thu âm sẵn mọi câu của hai MC bằng giọng tiếng Việt "Linh" của máy Mac (lệnh say), để điện thoại phát như phát nhạc
// thay vì nhờ máy tự đọc (nhiều điện thoại không có giọng tiếng Việt hoặc chặn đọc). MC 1 giọng trầm, MC 2 giọng cao và nhanh.
// Ra: public/am/mc/<mã>.mp3 và src/content/mc-am.json. Đổi câu thoại trong mc.ts thì chạy lại: node scripts/thu-mc.mjs
import { execFileSync } from "child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { maCau } from "../src/content/ma-cau.mjs";
const src = readFileSync("src/content/mc.ts", "utf8"), DICH = "public/am/mc";
const cau = [...new Map([...src.matchAll(/\b([ab])\("((?:[^"\\]|\\.)*)"/g)].map(([, w, t]) => [`${w}|${t}`, { who: w === "a" ? 1 : 2, text: t }])).values()];
// viết lại cho giọng đọc đọc đúng
const doc = (t) => t.replace(/12A4/g, "mười hai A bốn").replace(/(\d{1,2}):00/g, "$1 giờ").replace(/(\d{1,2}):(\d{2})/g, "$1 giờ $2").replace(/\bBTC\b/g, "bê tê xê").replace(/\bOTP\b/g, "ô tê pê").replace(/\bMC\b/g, "em xi").replace(/…/g, ".").toLocaleLowerCase("vi");
rmSync(DICH, { recursive: true, force: true }); mkdirSync(DICH, { recursive: true });
const tam = `${tmpdir()}/mc-${process.pid}.aiff`, ds = [];
for (const c of cau) {
  const ma = maCau(c.who, c.text);
  execFileSync("say", ["-v", "Linh", "-r", c.who === 1 ? "185" : "200", "-o", tam, doc(c.text)]);
  // MC 1: trầm xuống; MC 2: cao lên. asetrate đổi cao độ, atempo kéo tốc độ về lại cho tự nhiên
  const loc = c.who === 1 ? "asetrate=22050*0.86,aresample=44100,atempo=1.08" : "asetrate=22050*1.22,aresample=44100,atempo=0.92";
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", tam, "-af", `${loc},loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.02`, "-ac", "1", "-b:a", "48k", `${DICH}/${ma}.mp3`]);
  ds.push(ma);
}
rmSync(tam, { force: true });
writeFileSync("src/content/mc-am.json", JSON.stringify(ds.sort()));
console.log(`Đã thu ${ds.length} câu.`);
