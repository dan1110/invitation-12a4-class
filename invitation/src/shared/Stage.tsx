"use client";
import { nhoNhac, phatGiong, taiTruocGiong, amTat } from "./am";
import { maCau } from "@/content/ma-cau.mjs";
import MC_AM from "@/content/mc-am.json";
const CO_FILE = new Set(MC_AM as string[]);
/** File giọng thu sẵn của câu này (nếu có) */
const fileCau = (l: Line) => { const m = maCau(l.who, l.text); return CO_FILE.has(m) ? `/am/mc/${m}.mp3` : null; };
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { EGGS, MCS, SCRIPTS, TONES, type Line, type Spot, type Tone } from "@/content/mc";
import { Mc } from "./Mc";

type Look = "film" | "so" | "lop" | "thiep";
type Api = { say: (l: Line[]) => void; at: (s: Spot) => void; egg: (id: string) => void; tone: Tone; busy: boolean; line: Line | null };
const Ctx = createContext<Api | null>(null);
export const useStage = () => useContext(Ctx)!;

export const readLS = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") as T; } catch { return d; } };
export const writeLS = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* chế độ riêng tư */ } };

/** MC đọc một câu. Giữ câu đang đọc trong biến chung (Chrome Android hay "quên" câu đọc dở),
 *  đang đọc dở thì ngắt rồi chờ một nhịp mới đọc câu mới (đọc ngay sau khi ngắt thì điện thoại hay nuốt mất câu). */
let dangDoc: SpeechSynthesisUtterance | null = null, ngatLuc = -1e9;
const ngatMc = () => { ngatLuc = performance.now(); speechSynthesis.cancel(); };
function docMc(line: Line, voice: SpeechSynthesisVoice | null) {
  if (dangDoc && dangDoc.text === line.text && (speechSynthesis.speaking || speechSynthesis.pending)) return undefined; // đang đọc đúng câu này rồi
  const u = new SpeechSynthesisUtterance(line.text);
  if (voice) u.voice = voice; u.lang = voice?.lang ?? "vi-VN"; u.onstart = () => nhoNhac(true); u.onend = u.onerror = () => { nhoNhac(false); if (dangDoc === u) dangDoc = null; }; u.pitch = line.who === 1 ? 0.8 : 1.5; u.rate = line.who === 1 ? 1 : 1.2;
  const ban = speechSynthesis.speaking || speechSynthesis.pending || performance.now() - ngatLuc < 150; if (ban) ngatMc();
  const doc = () => { dangDoc = u; speechSynthesis.resume(); speechSynthesis.speak(u); };
  if (!ban) { doc(); return undefined; } return window.setTimeout(doc, 120);
}
function useVoice() {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null), [co, setCo] = useState(false);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return; setCo(true);
    const f = () => setVoice(speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi")) ?? null);
    f(); speechSynthesis.addEventListener("voiceschanged", f);
    return () => { speechSynthesis.removeEventListener("voiceschanged", f); speechSynthesis.cancel(); };
  }, []);
  return { voice, co };
}

export function Stage({ look, children }: { look: Look; children: React.ReactNode }) {
  const [tone, setTone] = useState<Tone>("nhay");
  const [queue, setQueue] = useState<Line[]>([]);
  const [i, setI] = useState(0);
  const [sound, setSound] = useState(false);
  const [embed, setEmbed] = useState(false);
  const { voice, co: coGiong } = useVoice();
  const line = queue[i] ?? null;

  useEffect(() => { setSound(readLS<boolean>("mcnoi", true)); setTone(readLS<Tone>("tone", "nhay")); setEmbed(new URLSearchParams(location.search).has("embed")); }, []);

  const say = useCallback((l: Line[]) => { setQueue(l); setI(0); taiTruocGiong(l.map(fileCau).filter((x): x is string => !!x)); }, []);
  const at = useCallback((s: Spot) => say(SCRIPTS[s][tone]), [say, tone]);
  const egg = useCallback((id: string) => {
    if (!EGGS[id]) return;
    writeLS("eggs", [...new Set([...readLS<string[]>("eggs", []), id])]);
    say(EGGS[id].lines);
  }, [say]);

  // Tiếng chỉ phát khi người xem tự bật
  useEffect(() => {
    if (!sound || !line) return;
    if (line.audio) { const a = new Audio(line.audio); a.play().catch(() => {}); return () => a.pause(); }
    if (amTat()) return;
    const f = fileCau(line);
    if (f) { const dung = phatGiong(f); if (dung) return () => { dung(); nhoNhac(false); }; }
    if (!coGiong) return;
    const hen = docMc(line, voice);
    return () => { clearTimeout(hen); ngatMc(); nhoNhac(false); };
  }, [sound, line, voice, coGiong]);

  // Easter egg toàn trang: mỗi quả chỉ tự nổ một lần trong một lượt xem
  const live = useRef({ egg, busy: false });
  live.current = { egg, busy: !!line };
  useEffect(() => {
    const done = new Set<string>();
    const fire = (id: string) => { if (done.has(id) || live.current.busy) return; done.add(id); live.current.egg(id); };
    let idle = 0, typed = "", ly = scrollY, lt = performance.now(), dist = 0;
    const wake = () => { clearTimeout(idle); idle = window.setTimeout(() => fire("ngu"), 45000); };
    const key = (e: KeyboardEvent) => {
      wake();
      if ((e.target as HTMLElement).matches?.("input,textarea,select")) return;
      typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === "12a4") fire("go");
    };
    const scroll = () => {
      wake(); const now = performance.now();
      if (now - lt > 900) { dist = 0; lt = now; }
      const step = Math.abs(scrollY - ly); ly = scrollY; if (step < innerHeight) dist += step; // bỏ qua cú nhảy do bấm link
      if (dist > innerHeight * 7) { dist = 0; fire("tay"); }
    };
    let left = 0; const title = document.title;
    const vis = () => {
      if (document.hidden) { left = Date.now(); document.title = "Ủa đi đâu dạ?"; }
      else { document.title = title; if (left && Date.now() - left > 8000) fire("quaylai"); }
    };
    const h = new Date().getHours(); const night = h < 4 ? window.setTimeout(() => fire("khuya"), 25000) : 0;
    wake();
    addEventListener("pointerdown", wake); addEventListener("keydown", key); addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", vis);
    return () => { clearTimeout(idle); clearTimeout(night); removeEventListener("pointerdown", wake); removeEventListener("keydown", key); removeEventListener("scroll", scroll); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const api = useMemo(() => ({ say, at, egg, tone, busy: !!line, line }), [say, at, egg, tone, line]);
  const last = i >= queue.length - 1;
  return (
    <Ctx.Provider value={api}>
      <div className={embed ? "embed" : undefined}>
        <nav className="pv-bar" aria-label="Bản thử">
          <select aria-label="Độ bựa của MC" value={tone} onChange={(e) => { const t = e.target.value as Tone; setTone(t); writeLS("tone", t); }}>
            {Object.entries(TONES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </nav>
        {children}
        {line && (
          <div className={`mc mc-${look}`} role="dialog" aria-label="Hai MC đang nói">
            <div className="mc-box">
              <div className="mc-tools">
                {(coGiong || line.audio || fileCau(line)) && <button onClick={() => { const b = !sound; setSound(b); writeLS("mcnoi", b); if (b && line && coGiong && !line.audio && !fileCau(line)) docMc(line, voice); }}>{sound ? "Tắt tiếng" : "Nghe tiếng"}</button>}
                <button onClick={() => setQueue([])}>Đóng</button>
              </div>
              <div className={`mc-face ${line.who === 1 ? "on" : ""}`}><Mc who={1} mood={line.who === 1 ? line.mood : queue[i - 1]?.who === 2 ? "batluc" : "thuong"} /></div>
              <button className={`mc-say w${line.who}`} onClick={() => (last ? setQueue([]) : setI(i + 1))} aria-live="polite">
                <b>{MCS[line.who].name}</b><span>{line.text}</span><i>{last ? "Chạm để đóng" : `Chạm để nghe tiếp (${i + 1}/${queue.length})`}</i>
              </button>
              <div className={`mc-face ${line.who === 2 ? "on" : ""}`}><Mc who={2} mood={line.who === 2 ? line.mood : "cuoi"} /></div>
            </div>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}

/** Chữ 12A4: bấm 5 lần hoặc giữ lâu là có chuyện */
export function Logo({ className, children }: { className?: string; children: React.ReactNode }) {
  const { egg } = useStage(); const n = useRef(0); const t = useRef(0);
  return (
    <button className={className} aria-label="12A4" onContextMenu={(e) => e.preventDefault()}
      onPointerDown={() => { t.current = window.setTimeout(() => { n.current = 0; egg("go"); }, 1100); }}
      onPointerUp={() => clearTimeout(t.current)} onPointerLeave={() => clearTimeout(t.current)}
      onClick={() => { if (++n.current >= 5) { n.current = 0; egg("logo"); } }}>{children}</button>
  );
}

export function SecretPetal({ className }: { className?: string }) {
  const { egg } = useStage();
  return (
    <button className={className} aria-label="Một cánh phượng" onClick={() => egg("bimat")} style={{ width: 44, height: 44, display: "grid", placeItems: "center" }}>
      <svg width="26" height="30" viewBox="0 0 26 30"><path d="M13 30Q-6 12 5 3Q13-3 21 3Q32 12 13 30Z" fill="#c2342f" /><path d="M13 28Q11 14 13 4" stroke="#7a1c2b" strokeWidth="1.5" fill="none" /></svg>
    </button>
  );
}
