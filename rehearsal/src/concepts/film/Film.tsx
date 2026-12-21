"use client";
import { Hen } from "@/shared/Hen";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CLOSING, EVENT, TIMELINE, countdownLine } from "@/content/event";
import { FORTUNES } from "@/content/mc";
import { PHOTOS, photoUrl, type Photo } from "@/content/media";
import { Logo, SecretPetal, Stage, useStage } from "@/shared/Stage";
import { calm, pick, useCountdown, useSeen } from "@/shared/hooks";
import { Rsvp } from "@/shared/Rsvp";
import "./film.css";

const CARDS = ["Năm 2017, họ xuất hiện…", "…rồi năm nào cũng phải gặp nhau một lần.", "Nhưng lần này là tròn 10 năm.", "Một cuộc triệu tập chưa từng có tiền lệ", "(kinh phí cũng chưa từng thấp vậy)"];

function Trailer({ onDone }: { onDone: () => void }) {
  const [on, setOn] = useState(false); const root = useRef<HTMLDivElement>(null);
  const { egg } = useStage();
  useEffect(() => {
    if (!on) return;
    if (calm()) { onDone(); return; }
    const c = gsap.context(() => {
      const t = gsap.timeline({ onComplete: onDone });
      ["3", "2", "1"].forEach((n) => t.set(".tr-num", { textContent: n }).fromTo(".tr-hand", { rotate: 0 }, { rotate: 360, duration: 0.75, ease: "none" }));
      t.set(".tr-lead", { autoAlpha: 0 });
      gsap.utils.toArray<HTMLElement>(".tr-card").forEach((el) => t.fromTo(el, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.5 }).to(el, { scale: 1.05, duration: 1.3, ease: "none" }).to(el, { autoAlpha: 0, duration: 0.25 }));
      t.fromTo(".tr-big", { autoAlpha: 0, scale: 3.2 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power4.in" }).to(".tr", { x: 6, duration: 0.05, repeat: 7, yoyo: true }).to({}, { duration: 0.8 });
    }, root);
    return () => c.revert();
  }, [on]); // eslint-disable-line
  return (
    <div ref={root}><div className="tr">
      {!on ? (
        <div className="tr-tape">
          <svg viewBox="0 0 360 210" aria-hidden><rect width="360" height="210" rx="12" fill="#1a0c10" /><rect x="8" y="8" width="344" height="194" rx="8" fill="#2b1419" /><rect x="34" y="20" width="292" height="104" rx="5" fill="#f3e2c0" /><path d="M34 34h292M34 104h292" stroke="#c2342f" strokeWidth="10" /><text x="180" y="82" textAnchor="middle" fontSize="34" fill="#40207a" fontFamily="var(--f-nerve)">12A4 (đừng ghi đè!)</text><rect x="78" y="134" width="204" height="50" rx="25" fill="#0d0508" /><g fill="#f3e2c0"><circle cx="106" cy="159" r="19" /><circle cx="254" cy="159" r="19" /></g><g fill="#0d0508"><circle cx="106" cy="159" r="9" /><circle cx="254" cy="159" r="9" /></g><path d="M130 150h70v18h-70z" fill="#5a1720" /></svg>
          <button className="tr-play" onClick={() => setOn(true)}>▶ Bỏ băng vô, bấm play</button>
          <button className="tr-out" onClick={() => egg("thoat")}>Thôi, em về</button>
        </div>
      ) : (<>
        <div className="tr-lead"><i className="tr-hand" /><b className="tr-num">3</b></div>
        {CARDS.map((c) => <p className="tr-card" key={c}>{c}</p>)}
        <p className="tr-card tr-big">12A4</p>
        <button className="tr-skip" onClick={onDone}>Tua qua ▶▶</button>
      </>)}
    </div></div>
  );
}

const Crowd = () => (
  <svg className="po-crowd" viewBox="0 0 800 300" preserveAspectRatio="xMidYMax slice" aria-hidden>
    {[[11, 210, 1.05, "#8d2430"], [9, 262, 1.35, "#5a1220"], [7, 330, 1.75, "#210a10"]].map(([n, y, s, c], r) =>
      Array.from({ length: n as number }, (_, i) => {
        const x = (i + 0.5 * (r % 2)) * (800 / ((n as number) - 1)), k = (i * 7 + r * 3) % 5;
        return <g key={`${r}-${i}`} fill={c as string} transform={`translate(${x} ${(y as number) - k * 5}) scale(${s})`}>
          <circle cy="-60" r="20" />{k % 2 === 0 ? <path d="M-20-62Q-26-18-14-8H14Q26-18 20-62Z" /> : <path d="M-22-64L-14-84L0-80L14-86L22-62Z" />}
          <path d="M-36 90Q-38-34-10-40H10Q38-34 36 90Z" />{k === 1 && <path d="M24-20L52-84L62-80L42 10Z" />}{k === 3 && <path d="M-24-20L-50-90L-60-86L-42 10Z" />}</g>;
      }))}
  </svg>
);

function Ticket() {
  const [x, setX] = useState(0), [torn, setTorn] = useState(false); const start = useRef<number | null>(null);
  const { at } = useStage();
  const tear = () => { if (torn) return; setTorn(true); at("sukien"); };
  return (
    <section id="thiep" className="tk-wrap">
      <h2>Vé của bạn đây</h2>
      <div className={`tk ${torn ? "torn" : ""}`}>
        <div className="tk-main">
          <p className="tk-top">Rạp {EVENT.school} hân hạnh chiếu lại</p>
          <p className="tk-name">10 Năm<br />Thanh Xuân<br />12A4</p>
          <Hen />
          <dl>
            <div><dt>Trang phục</dt><dd className="tk-dress">{EVENT.dress.map((c) => <span key={c.name}><i style={{ background: c.hex }} />{c.name}</span>)}</dd></div></dl>
        </div>
        <button className="tk-stub" aria-label="Xé cuống vé" style={torn ? undefined : { transform: `translate(${x * 0.3}px,${x}px) rotate(${x / 9}deg)` }}
          onPointerDown={(e) => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (start.current !== null && !torn) setX(Math.max(0, Math.min(90, e.clientY - start.current))); }}
          onPointerUp={() => { start.current = null; if (x > 45) tear(); else setX(0); }} onPointerCancel={() => { start.current = null; setX(0); }} onClick={tear}>
          <b>{torn ? "Đã soát vé" : "Xé ở đây"}</b><span>Ghế: có sẵn, không ai giành</span>
        </button>
      </div>
    </section>
  );
}

const SKY = ["#f2b277", "#e87a4d", "#b23a3a", "#5a1a35", "#250f24", "#12081a", "#12081a", "#2d1a3a", "#d98a6a"];
const mix = gsap.utils.interpolate(SKY);
const hhmm = (h: number) => `${String(Math.floor(h) % 24).padStart(2, "0")}:${String(Math.floor((h % 1) * 60)).padStart(2, "0")}`;

function Tua() {
  const box = useRef<HTMLElement>(null), scr = useRef<HTMLDivElement>(null), clock = useRef<HTMLElement>(null), [k, setK] = useState(0);
  const { at } = useStage();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const t = ScrollTrigger.create({ trigger: box.current, start: "top top", end: "bottom bottom", onUpdate: ({ progress: p }) => {
      // chia đều quãng cuộn cho 5 mốc, nội suy giờ giữa hai mốc
      const stops = [...TIMELINE.map((x) => x.hour), 29], q = p * 4.999, n = Math.floor(q), h = stops[n] + (stops[n + 1] - stops[n]) * (q - n);
      if (clock.current) clock.current.textContent = hhmm(h);
      const s = scr.current; if (s) { s.style.setProperty("--sky", mix((h - 16) / 13)); s.style.setProperty("--sun", `${Math.min(1, (h - 16) / 2.4) * 62}%`); s.style.setProperty("--moon", `${Math.max(0, 1 - Math.abs(h - 24) / 5) * 60}%`); s.style.setProperty("--lamp", String(h > 17.6 && h < 28.3 ? 1 : 0)); s.style.setProperty("--p", String(p)); }
      setK(n);
    } });
    return () => t.kill();
  }, []);
  const it = TIMELINE[k];
  const go = (i: number) => { const b = box.current!; scrollTo({ top: b.offsetTop + ((i + 0.3) / 5) * (b.offsetHeight - innerHeight), behavior: calm() ? "auto" : "smooth" }); };
  return (
    <section id="timeline" className="tua" ref={box}>
      <div className="tua-in" ref={scr}>
        <div className="tua-sky"><i className="sun" /><i className="moon" />
          <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMax slice" aria-hidden>
            <path d="M0 150Q120 90 260 150H800V260H0Z" fill="#3a1026" opacity=".55" /><path d="M0 170H800V260H0Z" fill="#2a0c1c" opacity=".7" /><path d="M0 214Q300 190 800 216V260H0Z" fill="#1a0710" />
            {[90, 700].map((x) => <g key={x} transform={`translate(${x} 232) scale(${x < 100 ? 1.5 : 1.15})`} fill="#1a0710"><path d="M-4 0Q8-60-2-120H6Q18-58 8 0Z" /><path d="M2-120Q-40-150-70-112Q-34-132 2-116Q-44-116-52-72Q-28-108 4-114Q40-106 50-66Q48-112 6-118Q44-134 74-104Q48-150 2-120Z" /></g>)}
            <path d="M90 60Q250 130 400 96T700 100" fill="none" stroke="#1a0710" strokeWidth="2" />
            <g className="lamps">{[150, 210, 270, 330, 390, 450, 510, 570, 630].map((x, i) => <circle key={x} cx={x} cy={[85, 103, 110, 108, 99, 90, 87, 90, 98][i]} r="6" />)}</g>
            <path d="M270 206H530V214H270ZM290 214h8v30h-8zM502 214h8v30h-8z" fill="#f3e2c0" /><path d="M300 190h14v16h-14zM350 184h10v22h-10zM400 192h18v14h-18zM460 184h10v22h-10z" fill="#c2342f" />
          </svg></div>
        <div className="tua-osd"><span>▶ PLAY</span><b ref={clock}>16:00</b></div>
        <div className="tua-txt" key={k}><p className="tua-time">{it.time}</p><h3>{it.title}</h3><p>{it.note}</p></div>
        <div className="tua-reel"><i />{TIMELINE.map((x, i) => <button key={x.time} className={i === k ? "on" : ""} onClick={() => go(i)} aria-label={`${x.time}: ${x.title}`}>{hhmm(x.hour)}</button>)}</div>
        <button className="tua-mc" onClick={() => at("timeline")}>Bật tiếng thuyết minh</button>
      </div>
    </section>
  );
}

function PhimAm() {
  const [seen, setSeen] = useState<string[]>([]), [big, setBig] = useState<Photo | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const open = (p: Photo) => { setSeen((s) => [...new Set([...s, p.id])]); setTimeout(() => { setBig(p); dlg.current?.showModal(); }, seen.includes(p.id) || calm() ? 0 : 900); };
  return (
    <section id="album" className="pa">
      <h2>Phim chưa rửa</h2>
      <p className="pa-sub">Chạm vào từng tấm để rửa ảnh. Đã rửa {seen.length}/{PHOTOS.length}.</p>
      <div className="pa-roll">{[PHOTOS.slice(0, 4), PHOTOS.slice(4)].map((row, r) => <div className="pa-strip" key={r}>{row.map((p, i) => (
        <button key={p.id} className={seen.includes(p.id) ? "ok" : ""} onClick={() => open(p)} aria-label={p.caption}><img src={photoUrl(p)} alt="" /><span>{r * 4 + i + 1}A</span></button>))}</div>)}</div>
      <dialog ref={dlg} className="pa-dlg" onClick={() => dlg.current?.close()}>{big && <figure><img src={photoUrl(big)} alt={big.caption} /><figcaption>{big.caption}</figcaption></figure>}<button>Cất lại</button></dialog>
    </section>
  );
}

function Kenh() {
  const [f, setF] = useState<string>(); const [noise, setNoise] = useState(false); const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!noise) return; const c = cv.current!.getContext("2d")!, im = c.createImageData(96, 72); let r = 0;
    const d = () => { for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 230; im.data[i] = v; im.data[i + 1] = v * 0.86; im.data[i + 2] = v * 0.78; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); r = requestAnimationFrame(d); };
    d(); const t = setTimeout(() => { setNoise(false); setF((o) => pick(FORTUNES, o)); }, 700); return () => { cancelAnimationFrame(r); clearTimeout(t); };
  }, [noise]);
  return (
    <section id="tro" className="kn"><h2>Kênh bói số 4</h2>
      <div className="kn-tv"><div className="kn-scr">{noise ? <canvas ref={cv} width={96} height={72} /> : <p aria-live="polite">{f ?? "Không có tín hiệu tương lai. Vặn nút thử coi."}</p>}</div>
        <button onClick={() => setNoise(true)} disabled={noise} aria-label="Chuyển kênh"><i style={{ rotate: `${FORTUNES.indexOf(f ?? "") * 40}deg` }} />Chuyển kênh</button></div>
    </section>
  );
}

function Body() {
  const { at, egg } = useStage(); const c = useCountdown(); const n = useRef(0);
  const ket = useSeen<HTMLDivElement>(() => at("ket"));
  return (<>
    <header id="mo" className="po"><div className="po-sun" /><Crowd />
      <div className="po-top">Phim tài liệu có yếu tố hài, dài 10 năm</div>
      <Logo className="po-logo">12A4</Logo>
      <h1>10 Năm Thanh Xuân</h1><p className="po-years">2017–2027</p>
      <div className="po-foot"><b>{EVENT.time}, {EVENT.solarLabel}</b><span>{EVENT.lunarDate}, {EVENT.venue}</span></div>
    </header>
    <Ticket />
    <section id="demnguoc" className="dn"><button onClick={() => { if (++n.current === 3) { n.current = 0; egg("dongho"); } }} aria-label="Đồng hồ đếm ngược"><span>{c.d}<small>ngày</small></span><span>{c.h}<small>giờ</small></span><span>{c.m}<small>phút</small></span><span>{c.s}<small>giây</small></span></button><p>{c.ready && countdownLine(c.days)}</p></section>
    <Tua /><PhimAm /><Kenh />
    <section id="rsvp" className="cast"><h2>Đăng ký vai diễn</h2><p>Có mặt hay không, tên bạn vẫn chạy ở cuối phim.</p><Rsvp send="Chốt vai" legend="Bạn vào vai nào?" /></section>
    <section id="ket" className="cr"><div className="cr-roll">
      <p>Đạo diễn<b>Không ai chịu nhận</b></p><p>Kịch bản<b>Tự phát suốt 10 năm</b></p>
      <p>Vai chính<b>Cả lớp 12A4</b><small>Tên từng người sẽ chạy ở đây khi có danh sách lớp</small></p>
      <p>Vai người bận không tới được<b>Vẫn là vai chính</b></p><p>Cố vấn nghiêm khắc<b>Thầy cô {EVENT.school}</b></p>
      <SecretPetal className="cr-petal" /></div>
      <div ref={ket} className="cr-end"><p>{CLOSING}</p><b>Hết phần 1</b><Hen gon /><button onClick={() => at("ket")}>Xem cảnh sau credit</button></div></section>
  </>);
}

function Inner() {
  const [inn, setInn] = useState(false);
  useEffect(() => { if (location.hash && location.hash !== "#mo") { setInn(true); setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 300); } }, []);
  return <main className="film">{inn ? <Body /> : <Trailer onDone={() => { setInn(true); scrollTo(0, 0); }} />}</main>;
}
export default function Film() { return <Stage look="film"><Inner /></Stage>; }
