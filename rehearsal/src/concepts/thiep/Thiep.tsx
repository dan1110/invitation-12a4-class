"use client";
import { Hen } from "@/shared/Hen";
import { useEffect, useRef, useState } from "react";
import { CLOSING, EVENT, TIMELINE, countdownLine } from "@/content/event";
import { FORTUNES } from "@/content/mc";
import { PHOTOS, photoUrl } from "@/content/media";
import { Logo, SecretPetal, Stage, useStage } from "@/shared/Stage";
import { pick, useCountdown } from "@/shared/hooks";
import { Rsvp } from "@/shared/Rsvp";
import { hasGL } from "@/shared/three";
import { buildCard, type Card } from "./card";
import "./thiep.css";

const STEP = ["thiep", "hen", "timeline", "album", "ket"];

function Phone({ onDone }: { onDone: () => void }) {
  const { at, egg, busy } = useStage(); const [up, setUp] = useState(false); const heard = useRef(false);
  useEffect(() => { if (!up) return; if (busy) heard.current = true; else if (heard.current) onDone(); }, [up, busy]); // eslint-disable-line
  return (
    <div className={`dt ${up ? "up" : ""}`}>
      <h1>{up ? "Alo?" : "Ban tổ chức đang gọi bạn"}</h1>
      <button className="dt-may" onClick={() => { if (!up) { setUp(true); at("mo"); } }} aria-label="Nhấc máy">
        <svg viewBox="0 0 400 330"><path d="M96 150H304Q352 236 366 306H34Q48 236 96 150Z" fill="#b8232a" /><path d="M34 306H366V322Q200 334 34 322Z" fill="#6d1220" /><path d="M118 150V120H146V150ZM254 150V120H282V150Z" fill="#6d1220" /><circle cx="200" cy="232" r="70" fill="#6d1220" /><circle cx="200" cy="228" r="66" fill="#fff4dc" />{Array.from({ length: 10 }, (_, i) => { const a = 0.9 + i * 0.52; return <g key={i}><circle cx={200 + Math.sin(a) * 47} cy={228 - Math.cos(a) * 47} r="11" fill="#c98f62" /><text x={200 + Math.sin(a) * 47} y={233 - Math.cos(a) * 47} fontSize="13" textAnchor="middle" fill="#4a101d">{(i + 1) % 10}</text></g>; })}<circle cx="200" cy="228" r="27" fill="#b8232a" /><text x="200" y="234" fontSize="17" textAnchor="middle" fill="#fff4dc" fontFamily="var(--f-chon)">12A4</text>
          <path d="M310 290Q390 290 380 200T372 120" fill="none" stroke="#4a101d" strokeWidth="7" strokeDasharray="7 5" className="day" />
          <g className="ong"><path d="M52 66Q200 6 348 66L372 118Q376 138 352 140H296Q276 140 278 118L276 100Q200 80 124 100L122 118Q124 140 104 140H48Q24 138 28 118Z" fill="#d6332f" /><path d="M70 72Q200 26 330 72" stroke="#f0776a" strokeWidth="7" fill="none" strokeLinecap="round" /></g></svg>
      </button>
      {!up && <div className="dt-nut"><button className="nut" onClick={() => { setUp(true); at("mo"); }}>Nhấc máy</button><button onClick={() => egg("khongnghe")}>Giả bộ không nghe</button></div>}
      {up && <button className="dt-bo" onClick={onDone}>Biết rồi, đưa thiệp đây</button>}
    </div>
  );
}

const HUONG = ["Đông", "Tây", "Nam", "Bắc"];
function DongTay() {
  const [n, setN] = useState(0), [run, setRun] = useState(false), [f, setF] = useState<string>();
  const go = (h: string) => { if (run) return; setRun(true); setF(undefined); const lan = h.length + 1; let i = 0; const t = setInterval(() => { setN((x) => x + 1); if (++i >= lan) { clearInterval(t); setRun(false); setF((o) => pick(FORTUNES, o)); } }, 260); };
  const v = n % 2;
  return (
    <div className="dtnb"><h2>Đông tây nam bắc</h2><p aria-live="polite">{run ? "Mở, khép, mở, khép…" : f ?? "Chọn một hướng đi."}</p>
      <div className={`gap ${v ? "doc" : "ngang"}`}>{HUONG.map((h, i) => <button key={h} className={`c${i}`} onClick={() => go(h)}><span>{h}</span></button>)}</div></div>
  );
}

function Inner() {
  const host = useRef<HTMLDivElement>(null), card = useRef<Card | null>(null), dlg = useRef<HTMLDialogElement>(null), clicks = useRef(0);
  const [st, setSt] = useState<"tai" | "xong" | "loi">("tai"), [phone, setPhone] = useState(true), [opened, setOpened] = useState(false), [p, setP] = useState(0), [k, setK] = useState(0), [pop, setPop] = useState<"anh" | "rsvp" | "tro" | null>(null), [ph, setPh] = useState(0);
  const { at, egg } = useStage(); const c = useCountdown();
  const show = (w: "anh" | "rsvp" | "tro") => { setPop(w); dlg.current?.showModal(); };
  useEffect(() => {
    if (!hasGL()) { setSt("loi"); return; } let dead = false;
    buildCard(host.current!, (i) => { setPh(i); show("anh"); }).then((r) => {
      if (dead) { r.dispose(); return; } card.current = r; setSt("xong");
      const h = location.hash.slice(1), i = STEP.indexOf(h); if (i >= 0 || h === "rsvp" || h === "tro") { const q = i < 0 ? 4 : i; setPhone(false); setOpened(true); setP(q); r.jump(q); if (h === "rsvp" || h === "tro") show(h); }
    }).catch(() => setSt("loi"));
    return () => { dead = true; card.current?.dispose(); card.current = null; };
  }, []);
  const go = (n: number) => { if (n < 0 || n >= STEP.length) return; setP(n); card.current?.page(n); };
  const mo = () => { setOpened(true); card.current?.open(); };
  const gio = (i: number) => { setK(i); card.current?.hour([16, 17, 17.25, 21.5, 24][i]); };
  const drag = useRef<{ x: number; y: number; m: boolean } | null>(null);
  const t = TIMELINE[k];
  return (
    <main className="thiep">
      <div className={`th-gl ${phone ? "an" : ""}`} ref={host}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, m: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (Math.hypot(x, y) > 8) d.m = true; card.current?.tilt(-x / 190, y / 260); }}
        onPointerUp={(e) => { if (drag.current && !drag.current.m) { if (!opened) mo(); else card.current?.tap(e.clientX, e.clientY); } drag.current = null; card.current?.tilt(0, 0); }} onPointerCancel={() => { drag.current = null; card.current?.tilt(0, 0); }} />
      {phone && <Phone onDone={() => setPhone(false)} />}
      {!phone && st === "tai" && <p className="th-tai" role="status">Đang gấp giấy…</p>}
      {st === "loi" && !phone && <p className="th-tai">Máy này không chạy được 3D, thông tin nằm ở dưới nha.</p>}
      {!phone && !opened && <div className="th-mo"><button className="nut" onClick={mo}>Mở thiệp</button></div>}
      {opened && <div className="th-to" key={p}>
        {p === 0 && <><h1>Mời bạn về lớp <Logo>12A4</Logo></h1><Hen gon nhac={false} /><p>Kéo ngang tấm thiệp để nghía hai bên.</p></>}
        {p === 1 && <><Hen /><p>Mặc trắng, đen hoặc be, như ba cái áo đang phơi kia.</p><button className="dem" onClick={() => { if (++clicks.current === 3) { clicks.current = 0; egg("dongho"); } }}>{c.d} ngày {c.h}:{c.m}:{c.s}</button><p>{c.ready && countdownLine(c.days)}</p></>}
        {p === 2 && <><div className="gio">{TIMELINE.map((x, i) => <button key={x.time} className={i === k ? "on" : ""} onClick={() => gio(i)}>{["16:00", "17:00", "17:15", "21:30", "Khuya"][i]}</button>)}</div><h2>{t.title}</h2><p><b>{t.time}.</b> {t.note}</p></>}
        {p === 3 && <><h2>Ảnh tự đứng dậy</h2><p>Chạm vào từng tấm để xem gần.</p></>}
        {p === 4 && <><h2>{CLOSING}</h2><Hen gon nhac={false} /><div className="hang"><button className="nut" onClick={() => show("rsvp")}>Báo có mặt hay vắng</button><button className="nut nhat" onClick={() => show("tro")}>Đông tây nam bắc</button><SecretPetal /></div></>}
        <nav className="th-nav"><button onClick={() => go(p - 1)} disabled={p === 0} aria-label="Trang trước">‹</button><button className="mcg" onClick={() => at((["sukien", "demnguoc", "timeline", "hoso", "ket"] as const)[p])}>Gọi MC</button><button className="toi" onClick={() => go(p === 4 ? 0 : p + 1)}>{p === 4 ? "Xem lại từ đầu" : "Lật trang ›"}</button></nav>
      </div>}
      <dialog ref={dlg} className={`th-dlg ${pop ?? ""}`} onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }} onClose={() => setPop(null)}>
        <button className="th-x" onClick={() => dlg.current?.close()}>Đóng</button>
        {pop === "anh" && <figure><img src={photoUrl(PHOTOS[ph])} alt="" /><figcaption>{PHOTOS[ph].caption}</figcaption></figure>}
        {pop === "rsvp" && <><h2>Bạn có tới không?</h2><Rsvp legend="Đừng ngại, sao cũng được:" send="Gửi về cho BTC" /></>}
        {pop === "tro" && <DongTay />}
      </dialog>
    </main>
  );
}
export default function Thiep() { return <Stage look="thiep"><Inner /></Stage>; }
