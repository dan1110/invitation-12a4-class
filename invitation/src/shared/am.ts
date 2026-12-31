import { NHAC } from "@/content/nhac";
import { moLoa } from "./loa";
/** Âm thanh tự tạo (không cần file). Chỉ kêu sau khi người xem đã chạm trang, và có nút tắt. */
let ctx: AudioContext | null = null, tat = false, vol: GainNode | null = null;
const mo = () => {
  if (!ctx) { moLoa(); try { ctx = new AudioContext(); vol = ctx.createGain(); vol.gain.value = 0.7; vol.connect(ctx.destination); } catch { return; } }
  if (ctx.state === "suspended") ctx.resume().then(() => { thuPhat(); bao(); }).catch(() => {});
  thuPhat();
};
if (typeof window !== "undefined") {
  try { tat = localStorage.getItem("amtat") === "1"; } catch { /* chế độ riêng tư */ }
  (["pointerdown", "touchend", "click", "keydown"] as const).forEach((e) => addEventListener(e, mo, { capture: true, passive: true }));
}
export const amTat = (v?: boolean) => { if (v !== undefined) { tat = v; try { localStorage.setItem("amtat", v ? "1" : ""); } catch { /* */ } if (v) { el?.pause(); dungPhao(); } else { thuPhat(); if (phaoMuon) phaoHoa(true); } bao(); } return tat; };

// ---- nhạc nền: bắt đầu từ lúc vào lớp; trình duyệt chặn thì chạm bất kỳ đâu sẽ phát ----
let el: HTMLAudioElement | null = null, nhacG: GainNode | null = null, muon = false, coFile = true, vang = false;
const subs = new Set<() => void>(); const bao = () => subs.forEach((f) => f());
export const theoDoiNhac = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** keu: đang thật sự nghe được; cho: muốn phát mà còn chờ người xem chạm */
export const nhacTT = () => { const keu = vang && coFile && ctx?.state === "running"; return { keu, cho: muon && !tat && coFile && !keu, coFile }; };
function thuPhat() {
  if (!muon || tat || !coFile || typeof document === "undefined" || document.hidden || !ctx || !vol) return;
  if (!el) {
    el = new Audio(NHAC.src); el.loop = true; el.preload = "auto";
    el.addEventListener("error", () => { coFile = false; vang = false; bao(); }); el.addEventListener("playing", () => { vang = true; bao(); }); el.addEventListener("pause", () => { vang = false; bao(); });
    try { const s = ctx.createMediaElementSource(el); nhacG = ctx.createGain(); nhacG.gain.value = 0; s.connect(nhacG).connect(vol); } catch { /* máy không cho nối, vẫn phát thẳng */ }
  }
  if (el.paused) el.play().then(() => { if (nhacG && ctx) { const t = ctx.currentTime; nhacG.gain.cancelScheduledValues(t); nhacG.gain.setValueAtTime(nhacG.gain.value, t); nhacG.gain.linearRampToValueAtTime(NHAC.to, t + 2.5); } bao(); }).catch(() => bao());
}
export function batNhac() { muon = true; mo(); }
/** MC đang đọc thành tiếng thì vặn nhỏ nhạc nền cho nghe rõ, đọc xong vặn lại */
export function nhoNhac(nho: boolean) {
  if (!nhacG || !ctx || el?.paused) return; const t = ctx.currentTime;
  nhacG.gain.cancelScheduledValues(t); nhacG.gain.setValueAtTime(nhacG.gain.value, t); nhacG.gain.linearRampToValueAtTime(nho ? NHAC.to * 0.3 : NHAC.to, t + 0.4);
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden) el?.pause(); else thuPhat(); });
const san = () => (!tat && ctx && vol && ctx.state === "running" && !document.hidden ? ctx : null);

const nhieu = (c: AudioContext, d: number) => { const b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; };
function on(c: AudioContext, d: number, t: number, loc: BiquadFilterType, f: number, q = 0.8) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nhieu(c, d); b.type = loc; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(g).connect(vol!); s.start(t); return g.gain;
}
function not(c: AudioContext, f: number, t: number, d: number, to: number, kieu: OscillatorType = "triangle", f2?: number) {
  const o = c.createOscillator(), g = c.createGain(); o.type = kieu; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(to, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(vol!); o.start(t); o.stop(t + d + 0.05);
}

/** Tiếng phấn rít: n nét, mỗi nét dai giây, bắt đầu sau tre giây */
export function phan(n: number, dai: number, tre = 0) {
  const c = san(); if (!c) return;
  for (let k = 0; k < n; k++) { const t0 = c.currentTime + tre + k * dai, g = on(c, dai, t0, "bandpass", 2600 + k * 300, 0.9); g.setValueAtTime(0, t0); for (let x = 0; x < dai * 0.88; x += 0.07) g.setValueAtTime(0.04 + Math.random() * (Math.random() < 0.15 ? 0.4 : 0.16), t0 + x); g.setValueAtTime(0, t0 + dai * 0.9); }
}
/** Trống dồn dai giây, rồi chũm chọe và hợp âm "tèn ten" */
export function tronDon(dai = 1.5) {
  const c = san(); if (!c) return; const t0 = c.currentTime, g = on(c, dai, t0, "bandpass", 190, 1.1);
  for (let x = 0; x < dai; x += 1 / 22) g.setValueAtTime((0.15 + 0.85 * (x / dai)) * (Math.round(x * 22) % 2 ? 0.25 : 1) * 0.9, t0 + x); g.setValueAtTime(0, t0 + dai);
  const h = t0 + dai; not(c, 110, h, 0.45, 0.9, "sine", 45); const cc = on(c, 1.4, h, "highpass", 5000); cc.setValueAtTime(0.35, h); cc.exponentialRampToValueAtTime(0.001, h + 1.3);
  [523, 659, 784, 1047].forEach((f, i) => not(c, f, h + 0.08 + i * 0.07, 1.1, 0.13));
}
/** Tiếng pháo hoa: tiếng nổ (có cả dải trung để loa điện thoại nghe được) rồi tiếng lách tách rơi xuống */
export function bum() {
  const c = san(); if (!c) return; const t = c.currentTime + 0.05 + Math.random() * 0.1;
  const tram = on(c, 1.4, t, "lowpass", 180, 0.7); tram.setValueAtTime(0.9, t); tram.exponentialRampToValueAtTime(0.001, t + 1.3);
  const giua = on(c, 0.6, t, "bandpass", 700 + Math.random() * 400, 0.6); giua.setValueAtTime(0.7, t); giua.exponentialRampToValueAtTime(0.001, t + 0.45);
  const dap = on(c, 0.15, t, "highpass", 1500); dap.setValueAtTime(0.5, t); dap.exponentialRampToValueAtTime(0.001, t + 0.08);
  const r = on(c, 1.6, t + 0.2, "highpass", 3000); r.setValueAtTime(0, t);
  for (let x = 0.2; x < 1.6; x += 0.025) r.setValueAtTime(Math.random() < 0.4 ? (0.32 * Math.random()) * (1.7 - x) : 0, t + x);
  r.setValueAtTime(0, t + 1.6);
}

// ---- tiếng pháo hoa thật (file của BTC): phát lặp suốt đoạn cuối, vào thì to dần, rời đi thì nhỏ dần rồi tắt ----
let phaoBuf: AudioBuffer | null = null, phaoTai: Promise<void> | null = null, phaoNguon: AudioBufferSourceNode | null = null, phaoG: GainNode | null = null, phaoMuon = false;
const PHAO_TO = 0.85;
function taiPhao(c: AudioContext) {
  phaoTai ??= fetch("/am/phao.mp3").then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).then((b) => { phaoBuf = b; }).catch(() => { phaoTai = null; });
  return phaoTai;
}
/** Bật/tắt tiếng pháo hoa nền. Trả về false nếu chưa có file để phát (khi đó dùng tiếng tự tạo). */
export function phaoHoa(bat: boolean): boolean {
  phaoMuon = bat;
  if (!bat) { if (phaoNguon && phaoG && ctx) { const t = ctx.currentTime, n = phaoNguon; phaoG.gain.cancelScheduledValues(t); phaoG.gain.setValueAtTime(phaoG.gain.value, t); phaoG.gain.linearRampToValueAtTime(0, t + 1.2); n.stop(t + 1.3); phaoNguon = null; } return true; }
  const c = san(); if (!c) return false;
  if (!phaoBuf) { taiPhao(c)?.then(() => { if (phaoMuon) phaoHoa(true); }); return false; }
  if (phaoNguon) return true;
  phaoG = c.createGain(); phaoG.connect(vol!); const s = c.createBufferSource(); s.buffer = phaoBuf; s.loop = true; s.connect(phaoG);
  const t = c.currentTime; phaoG.gain.setValueAtTime(0, t); phaoG.gain.linearRampToValueAtTime(PHAO_TO, t + 1.5); s.start(t, Math.random() * 20); phaoNguon = s; return true;
}
/** tạm im (ẩn tab, bấm tắt tiếng) nhưng vẫn nhớ là đang muốn nghe pháo */
function dungPhao() { const m = phaoMuon; phaoHoa(false); phaoMuon = m; }
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (document.hidden) dungPhao(); else if (phaoMuon) phaoHoa(true); });

// ---- giọng MC thu sẵn: phát qua cùng đường với nhạc nền (đã mở khoá từ cú chạm đầu), nên điện thoại nào phát được nhạc là nghe được MC ----
const giongDaTai = new Map<string, Promise<AudioBuffer>>(); let giongDang: AudioBufferSourceNode | null = null;
function taiGiong(c: AudioContext, url: string) {
  let p = giongDaTai.get(url);
  if (!p) { p = fetch(url).then((r) => { if (!r.ok) throw new Error(); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)); giongDaTai.set(url, p); p.catch(() => giongDaTai.delete(url)); }
  return p;
}
/** Tải sẵn mấy câu sắp nói cho bấm tới đâu nghe tới đó */
export function taiTruocGiong(urls: string[]) { if (ctx) urls.forEach((u) => taiGiong(ctx!, u).catch(() => {})); }
/** Phát một câu MC. Trả về hàm dừng, hoặc null nếu chưa phát được (người xem tắt tiếng / chưa chạm trang). */
export function phatGiong(url: string): (() => void) | null {
  if (!ctx || !vol || tat) return null; const c = ctx;
  if (c.state !== "running") c.resume().catch(() => {});
  let huy = false, s: AudioBufferSourceNode | null = null;
  taiGiong(c, url).then((buf) => {
    if (huy) return; try { giongDang?.stop(); } catch { /* */ }
    s = c.createBufferSource(); s.buffer = buf; s.connect(vol!); const minh = s;
    s.onended = () => { if (giongDang === minh) { giongDang = null; nhoNhac(false); } };
    nhoNhac(true); s.start(); giongDang = s;
  }).catch(() => {});
  return () => { huy = true; if (s) { try { s.stop(); } catch { /* */ } } };
}
