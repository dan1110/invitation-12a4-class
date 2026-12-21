import { EVENT } from "@/content/event";
/** Tranh giấy cắt cho từng lớp thiệp. Hệ toạ độ: rộng 1100, đáy là y = H */
type C = CanvasRenderingContext2D;
export const P = { kem: "#fff4dc", be: "#ecd0a0", hong: "#eda085", cam: "#e2694a", do: "#c22f2c", ruou: "#8a1f30", tham: "#4a101d", den: "#260911" };
const path = (c: C, d: string, f: string, t?: [number, number, number, number?]) => { c.save(); if (t) { c.translate(t[0], t[1]); c.scale(t[2], t[3] ?? Math.abs(t[2])); } c.fillStyle = f; c.fill(new Path2D(d)); c.restore(); };
const base = (c: C, H: number, h: number, f: string) => { c.fillStyle = f; c.fillRect(0, H - h, 1100, h); };
const circ = (c: C, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const PALM = "M-7 0Q8-60-3-122L8-122Q20-58 11 0ZM2-120Q-40-152-76-108Q-34-134 2-114Q-46-114-56-66Q-28-106 4-112Q42-104 54-60Q50-112 6-118Q46-134 80-98Q50-152 4-122Q6-150-18-168Q12-160 8-118Z";
const word = (c: C, s: string, x: number, y: number, px: number, font: string, f: string, stroke?: string, w = 0) => { c.font = `400 ${px}px ${font}`; c.textAlign = "center"; c.lineJoin = "round"; if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.strokeText(s, x, y); } c.fillStyle = f; c.fillText(s, x, y); };
const bloom = (c: C, x: number, y: number, r: number, i: number) => { for (let k = 0; k < 5; k++) { c.save(); c.translate(x, y); c.rotate(k * 1.257 + i); path(c, "M0 0Q-20-20-9-38Q0-46 9-38Q20-20 0 0", i % 2 ? P.do : P.cam, [0, 0, r / 40]); c.restore(); } circ(c, x, y, r * 0.17, "#ffd98a"); };
const wave = (c: C, y: number, a: number, H: number, f: string, ph = 0) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (let x = 0; x <= 1100; x += 110) c.quadraticCurveTo(x + 55, y + ((x / 110 + ph) % 2 ? a : -a), x + 110, y); c.lineTo(1100, H); c.fill(); };
export const person = (c: C, x: number, y: number, s: number, f: string, k: number) => {
  circ(c, x, y - 118 * s, 27 * s, f); path(c, "M-42 0Q-46-78-12-90H12Q46-78 42 0Z", f, [x, y, s]);
  if (k % 3 === 0) path(c, "M-27-120Q-32-74-18-62H18Q32-74 27-120Z", f, [x, y, s]);
  if (k % 4 === 1) path(c, "M24-76L58-150L72-144L46-40Z", f, [x, y, s]); if (k % 4 === 2) path(c, "M-24-76L-58-150L-72-144L-46-40Z", f, [x, y, s]);
};
const lights = (c: C, y: number, lit = true) => { c.strokeStyle = P.den; c.lineWidth = 4; for (const x of [0, 367, 734]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 183, y + 120, x + 367, y); c.stroke(); for (let i = 1; i < 6; i++) { const u = i / 6; circ(c, x + 367 * u, y + 240 * u * (1 - u) + 10, 12, lit ? "#ffdc8f" : P.be); } } };

export type Layer = { d: number; h: number; draw: (c: C, H: number) => void };
export type SceneArt = { back: (c: C, H: number) => void; floor: (c: C, H: number) => void; layers: Layer[] };
const plain = (f: string, dots: string) => (c: C, H: number) => { c.fillStyle = f; c.fillRect(0, 0, 1100, H); c.fillStyle = dots; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc((i * 223) % 1100, (i * 137) % H, 5, 0, 7); c.fill(); } };
const skyAt = (h: number) => (h < 16.9 ? ["#f7c48a", "#ffe9bd"] : h < 17.2 ? ["#ec8a5c", "#ffd49a"] : h < 21 ? ["#8a2a46", "#e8755a"] : h < 23 ? ["#2c1230", "#6a2448"] : ["#1b0c22", "#40193f"]);

export function scenes(font: string, hour: () => number, imgs: (HTMLImageElement | null)[]): SceneArt[] {
  return [
    { // 0: cổng trường
      floor: plain(P.hong, "#e58c70"),
      back: (c, H) => { c.fillStyle = P.do; c.fillRect(0, 0, 1100, H); c.save(); c.translate(550, H * 0.72); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); if (i % 2) { c.fillStyle = "#d4463a"; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1100); c.lineTo(90, -1100); c.fill(); } } c.restore(); circ(c, 550, H * 0.62, 250, "#ffd98a"); circ(c, 550, H * 0.62, 205, "#ffebbd"); },
      layers: [
        { d: 0.45, h: 1.95, draw: (c, H) => { c.fillStyle = P.kem; c.fillRect(110, H - 380, 880, 380); path(c, "M80 0L550-120L1020 0Z", P.ruou, [0, H - 372, 1]); c.fillStyle = P.ruou; for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const x = 150 + i * 104 + (i > 3 ? 20 : 0); c.beginPath(); c.roundRect(x, H - 330 + r * 160, 62, 100, [31, 31, 0, 0]); c.fill(); } c.fillStyle = P.tham; c.fillRect(506, H - 170, 88, 170); c.fillStyle = P.do; c.fillRect(546, H - 575, 7, 100); path(c, "M0 0L80 20L0 46Z", "#ffd98a", [552, H - 575, 1]); } },
        { d: 1.0, h: 1.75, draw: (c, H) => { base(c, H, 34, P.cam); path(c, PALM, P.tham, [70, H, 2.6]); path(c, PALM, P.tham, [1035, H, -2.4]); word(c, "12A4", 550, H - 40, 372, font, P.kem, P.ruou, 34); } },
        { d: 1.62, h: 0.95, draw: (c, H) => { base(c, H, 26, P.ruou); for (let i = 0; i < 9; i++) if (i !== 4) person(c, 70 + i * 120, H, 1.16 + (i % 3) * 0.12, i % 2 ? P.ruou : P.tham, i); } },
        { d: 2.3, h: 0.6, draw: (c, H) => { path(c, "M60 40H1040L1000 90L1040 140H60L100 90Z", P.kem, [0, H - 146, 1]); base(c, H, 14, P.kem); word(c, "10 Năm Thanh Xuân", 550, H - 40, 64, font, P.do); [14, 96, 1006, 1088].forEach((x, i) => bloom(c, x, H - 40, 52, i)); } },
      ],
    },
    { // 1: biển Dốc Lết
      floor: plain(P.be, "#dcb97f"),
      back: (c, H) => { c.fillStyle = "#f6b27c"; c.fillRect(0, 0, 1100, H); circ(c, 760, H * 0.5, 190, "#f8c894"); circ(c, 760, H * 0.5, 145, "#ffecc0"); for (const [x, y, w] of [[200, 200, 260], [900, 130, 190], [420, 330, 170]]) { c.fillStyle = "#fbd3a6"; c.beginPath(); c.roundRect(x - w / 2, y, w, 34, 17); c.roundRect(x - w / 3, y - 26, w / 1.8, 40, 20); c.fill(); } },
      layers: [
        { d: 0.4, h: 1.3, draw: (c, H) => { path(c, "M0 0V-160Q120-300 260-190Q360-280 470-120Q620-170 700-60H1100V0Z", P.hong, [0, H, 1]); wave(c, H - 80, 22, H, P.cam); } },
        { d: 0.95, h: 1.95, draw: (c, H) => { wave(c, H - 90, 26, H, P.do, 1); path(c, PALM, P.tham, [110, H, 3.15]); path(c, PALM, P.ruou, [985, H, -2.7]); path(c, "M0 0H120L96 34H22ZM54-6V-96L112-10Z", P.kem, [560, H - 118, 1.1]); } },
        { d: 1.55, h: 1.45, draw: (c, H) => { wave(c, H - 44, 14, H, P.ruou); c.fillStyle = P.tham; c.fillRect(196, H - 330, 16, 330); c.fillRect(888, H - 330, 16, 330); c.strokeStyle = P.tham; c.lineWidth = 6; c.beginPath(); c.moveTo(200, H - 318); c.quadraticCurveTo(550, H - 262, 900, H - 318); c.stroke(); EVENT.dress.forEach((d, i) => { const x = 330 + i * 220, y = H - 296 + (i === 1 ? 14 : 0); c.save(); c.translate(x, y); c.scale(1.5, 1.5); const s = new Path2D("M-28 0L-64 20L-52 50L-36 42V120H36V42L52 50L64 20L28 0Q0 20-28 0Z"); c.fillStyle = d.hex; c.fill(s); c.lineWidth = 3; c.strokeStyle = P.ruou; c.stroke(s); c.restore(); }); } },
        { d: 2.25, h: 0.62, draw: (c, H) => { path(c, "M0 0V-60Q200-120 420-70T1100-66V0Z", P.kem, [0, H, 1]); c.fillStyle = P.do; c.beginPath(); c.roundRect(210, H - 146, 680, 104, 12); c.fill(); word(c, EVENT.venue, 550, H - 74, 58, font, P.kem); } },
      ],
    },
    { // 2: đồng hồ và bàn tiệc
      floor: plain(P.ruou, "#9c2a3c"),
      back: (c, H) => { const [a, b] = skyAt(hour()), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 1100, H); if (hour() > 17.2) for (let i = 0; i < 40; i++) circ(c, (i * 271) % 1100, (i * 97) % (H * 0.6), 3 + (i % 3) * 2, "#ffe7b0"); lights(c, 60, hour() > 17); },
      layers: [
        { d: 0.5, h: 2.25, draw: (c, H) => { const r = 218, y = H - 318; base(c, H, 30, P.tham); path(c, "M-90 0L-60-140H60L90 0Z", P.tham, [550, H, 1]); circ(c, 550, y, r, P.tham); circ(c, 550, y, r - 20, P.do); circ(c, 550, y, r - 40, P.kem); for (let i = 1; i < 13; i++) word(c, String(i), 550 + Math.sin((i / 6) * Math.PI) * 142, y + 17 - Math.cos((i / 6) * Math.PI) * 142, 46, font, P.ruou); const h = hour(); const hand = (a: number, l: number, w: number, f: string) => { c.save(); c.translate(550, y); c.rotate(a); c.fillStyle = f; c.beginPath(); c.roundRect(-w / 2, -l, w, l + 18, w / 2); c.fill(); c.restore(); }; hand(((h % 12) / 12) * 6.283, 88, 17, P.den); hand((h % 1) * 6.283, 134, 10, P.do); circ(c, 550, y, 15, P.den); path(c, PALM, P.tham, [90, H, 2.7]); path(c, PALM, P.tham, [1010, H, -2.7]); } },
        { d: 1.2, h: 1.1, draw: (c, H) => { for (let i = 0; i < 8; i++) person(c, 90 + i * 132, H - 30, 1.22, i % 2 ? P.cam : P.hong, i + 1); base(c, H, 70, P.den); } },
        { d: 1.75, h: 0.72, draw: (c, H) => { c.fillStyle = P.kem; c.fillRect(50, H - 90, 1000, 90); c.fillStyle = P.be; for (let i = 0; i < 20; i++) { c.beginPath(); c.arc(75 + i * 50, H - 46, 25, 0, Math.PI); c.fill(); } for (let i = 0; i < 9; i++) { const x = 120 + i * 108; if (i % 3 === 1) { path(c, "M-54 0Q0-84 54 0Z", P.cam, [x, H - 86, 1]); } else path(c, "M-26-90H26L16-34Q0-20-16-34ZM-4-26H4V-6H-4ZM-20-8H20V0H-20Z", P.do, [x, H - 86, 0.95]); } } },
      ],
    },
    { // 3: ảnh dựng bậc thang
      floor: plain(P.kem, P.be),
      back: (c, H) => { c.fillStyle = "#d9654c"; c.fillRect(0, 0, 1100, H); c.fillStyle = "#e07a5e"; for (let i = 0; i < 10; i++) c.fillRect(i * 110, 0, 55, H); word(c, "Tụi mình đó", 550, 150, 108, font, P.kem); },
      layers: [[0.5, 1.85, 0, 3], [1.15, 1.35, 3, 3], [1.8, 0.95, 6, 2]].map(([d, h, from, n]) => ({ d, h, draw: (c: C, H: number) => { base(c, H, 26, P.ruou); for (let i = 0; i < n; i++) { const w = n === 3 ? 330 : 360, x = 550 + (i - (n - 1) / 2) * (w + 26), hh = Math.min(H - 24, 268), top = from === 0 ? H - hh - 175 : from === 3 ? H - hh - 60 : H - hh - 8; if (from < 6) { c.fillStyle = P.tham; c.fillRect(x - 9, top, 18, H - top); } c.fillStyle = i % 2 ? P.kem : "#fffaf0"; c.fillRect(x - w / 2, top, w, hh); const im = imgs[from + i]; if (im) c.drawImage(im, x - w / 2 + 14, top + 14, w - 28, hh - 28 - 16); } } })),
    },
    { // 4: đông đủ
      floor: plain(P.tham, P.ruou),
      back: (c, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2c1230"); g.addColorStop(1, "#b53d44"); c.fillStyle = g; c.fillRect(0, 0, 1100, H); for (let i = 0; i < 50; i++) circ(c, (i * 271) % 1100, (i * 97) % (H * 0.6), 3 + (i % 3) * 2, "#ffe7b0"); circ(c, 210, 190, 78, "#ffecc0"); },
      layers: [
        { d: 0.45, h: 2.3, draw: (c, H) => { c.fillStyle = P.den; c.fillRect(24, H - 540, 14, 540); c.fillRect(1062, H - 540, 14, 540); lights(c, H - 535); word(c, "12A4", 550, H - 190, 330, font, "#ffd98a", P.ruou, 30); base(c, H, 40, P.ruou); } },
        { d: 1.0, h: 1.25, draw: (c, H) => { base(c, H, 40, P.cam); for (let i = 0; i < 11; i++) person(c, 50 + i * 100, H - 30, 1.35 + (i % 3) * 0.12, i % 2 ? P.cam : P.hong, i); } },
        { d: 1.55, h: 1.0, draw: (c, H) => { base(c, H, 34, P.do); for (let i = 0; i < 9; i++) person(c, 78 + i * 118, H - 24, 1.3 + (i % 2) * 0.16, i % 2 ? P.do : "#a92a33", i + 2); } },
        { d: 2.1, h: 0.8, draw: (c, H) => { base(c, H, 30, P.kem); for (let i = 0; i < 8; i++) { const x = 90 + i * 131; path(c, "M-40 0V-96Q-40-128 0-128T40-96V0H28V-44H-28V0ZM-26-92V-60H26V-92Q26-112 0-112T-26-92Z", P.kem, [x, H - 6, 1]); } } },
      ],
    },
  ];
}
export const cover = (font: string) => (c: C, H: number) => { c.fillStyle = P.do; c.fillRect(0, 0, 1100, H); c.strokeStyle = P.kem; c.lineWidth = 8; c.strokeRect(36, 36, 1028, H - 72); circ(c, 550, H * 0.45, 190, "#ffd98a"); word(c, "12A4", 550, H * 0.45 + 50, 140, font, P.ruou); word(c, "Gửi người nhà", 550, H * 0.86, 88, font, P.kem);[[90, 90], [1010, 90], [90, H - 90], [1010, H - 90]].forEach(([x, y], i) => bloom(c, x, y, 66, i)); };
