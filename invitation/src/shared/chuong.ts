/** Tiếng chuông điện thoại quay số, tự tạo bằng máy nên không cần file âm thanh. */
import { moLoa } from "./loa";
const CHU_KY = 2.8;
/** Đang trong hồi "reng" hay không: reng, reng, nghỉ. Hình rung và tiếng dùng chung nhịp này. */
export const dangReng = (t: number) => { const u = t % CHU_KY; return u < 0.62 || (u > 0.82 && u < 1.44); };

function thu(c: AudioContext) {
  const sr = c.sampleRate, n = Math.floor(sr * CHU_KY), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
  // hai quả chuông đồng, búa gõ qua lại 24 lần mỗi giây
  const chuong = [[1180, 2790, 4460], [1490, 3420, 5230]], to = [1, 0.5, 0.22], tat = [9, 15, 26], dai = Math.floor(sr * 0.42);
  for (let k = 0; k * (1 / 24) < CHU_KY; k++) {
    const t0 = k / 24; if (!dangReng(t0)) continue; const s0 = Math.floor(t0 * sr), f = chuong[k % 2];
    for (let i = 0; i < dai; i++) { const t = i / sr; let v = 0; for (let j = 0; j < 3; j++) v += Math.sin(6.2832 * f[j] * t) * to[j] * Math.exp(-tat[j] * t); d[(s0 + i) % n] += v * Math.min(1, t * 1500); }
  }
  let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= m || 1;
  return buf;
}

export type Chuong = { mo: () => boolean; dung: (cach?: boolean) => void };
/** Thử reo ngay. Trình duyệt chặn thì báo onState(false) và chờ người xem chạm trang (gọi mo). */
export function reo(onState: (keu: boolean) => void): Chuong | null {
  moLoa(); let c: AudioContext; try { c = new AudioContext(); } catch { return null; }
  const vol = c.createGain(); vol.gain.value = 0.3; vol.connect(c.destination);
  let src: AudioBufferSourceNode | null = null, xong = false;
  const chay = () => { if (xong) return; const keu = c.state === "running"; if (keu && !src) { src = c.createBufferSource(); src.buffer = thu(c); src.loop = true; src.connect(vol); src.start(0, (performance.now() / 1000) % CHU_KY); } onState(keu); };
  const an = () => { vol.gain.value = document.hidden ? 0 : 0.3; }; // chuyển sang tab khác thì im
  c.addEventListener("statechange", chay); document.addEventListener("visibilitychange", an); an(); chay(); c.resume().catch(() => {});
  return {
    mo() { if (c.state === "running") return false; c.resume().catch(() => {}); return true; },
    dung(cach) {
      if (xong) return; xong = true; document.removeEventListener("visibilitychange", an); src?.stop();
      if (cach && c.state === "running") { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = "triangle"; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.06); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.1); }
      setTimeout(() => c.close().catch(() => {}), 250);
    },
  };
}
