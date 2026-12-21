"use client";
import { Hen } from "@/shared/Hen";
import { useEffect, useRef, useState } from "react";
import { CLOSING, EVENT, TIMELINE, countdownLine } from "@/content/event";
import { FORTUNES } from "@/content/mc";
import { PHOTOS, photoUrl } from "@/content/media";
import { Logo, SecretPetal, Stage, useStage } from "@/shared/Stage";
import { pick, useCountdown } from "@/shared/hooks";
import { Rsvp } from "@/shared/Rsvp";
import { reo, type Chuong } from "@/shared/chuong";
import { hasGL } from "@/shared/three";
import { buildRoom, type Room } from "./room";
import "./lop.css";

function Inner() {
  const host = useRef<HTMLDivElement>(null), room = useRef<Room | null>(null), dlg = useRef<HTMLDialogElement>(null), n = useRef(0);
  const [state, setState] = useState<"tai" | "xong" | "loi">("tai"), [inn, setInn] = useState(false), [alo, setAlo] = useState(false), [k, setK] = useState(0), [ph, setPh] = useState(0), [f, setF] = useState<string>();
  const { at, egg, say, busy, line } = useStage(); const c = useCountdown(); const atR = useRef(at); atR.current = at;

  useEffect(() => {
    if (!hasGL()) { setState("loi"); setInn(true); return; }
    let dead = false;
    buildRoom(host.current!, (i) => { setPh(i); dlg.current?.showModal(); }).then((r) => {
      if (dead) { r.dispose(); return; } room.current = r; setState("xong");
      if (location.hash && location.hash !== "#mo") { setInn(true); r.phone("nghi"); setTimeout(() => { document.querySelector(location.hash)?.scrollIntoView(); setTimeout(() => r.jump(), 150); }, 60); }
    }).catch(() => { setState("loi"); setInn(true); });
    return () => { dead = true; room.current?.dispose(); room.current = null; };
  }, []);
  // Chuông reo từ lúc thấy điện thoại tới khi nhấc máy
  const [keu, setKeu] = useState<boolean | null>(null), [im, setIm] = useState(false), chuong = useRef<Chuong | null>(null), vuaMo = useRef(0), cho = state === "xong" && !inn && !alo;
  useEffect(() => {
    if (!cho || im || new URLSearchParams(location.search).has("embed")) return;
    const c = chuong.current = reo(setKeu); if (!c) return; let lan = 0;
    const cham = () => { if (c.mo() && !lan++) vuaMo.current = performance.now(); };
    const ev = ["touchend", "click", "keydown"] as const; ev.forEach((e) => addEventListener(e, cham, true));
    return () => { ev.forEach((e) => removeEventListener(e, cham, true)); c.dung(!im); chuong.current = null; };
  }, [cho, im]);
  // lần chạm đầu vào khung cảnh chỉ để bật chuông, lần sau mới là nhấc máy
  const chamMay = () => { if (performance.now() - vuaMo.current > 700 || !vuaMo.current) nhac(); };
  useEffect(() => { room.current?.talk(line?.who ?? 0); }, [line]);
  useEffect(() => {
    if (!inn) return; let told = false;
    const f = () => {
      const r = room.current, mid = innerHeight * 0.55; let id = "mo";
      document.querySelectorAll<HTMLElement>("[data-stop]").forEach((e) => { if (e.getBoundingClientRect().top < mid) id = e.dataset.stop!; });
      r?.go(id);
      const tl = document.getElementById("timeline")!, b = tl.getBoundingClientRect(), p = Math.max(0, Math.min(0.999, -b.top / (b.height - innerHeight))), i = Math.floor(p * 5); setK(i);
      r?.hour(id === "mo" || id === "thiep" ? 16 : id === "timeline" ? [16, 17, 18.8, 21.5, 24][i] : id === "ket" ? 20 : id === "album" ? 17 : 17.4);
      if (id === "timeline" && !told) { told = true; atR.current("timeline"); }
    };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f); return () => { removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, [inn]);
  const nhac = () => { if (alo || inn || state !== "xong") return; setAlo(true); room.current?.phone("nghe"); room.current?.go("nghe"); at("goi"); };
  const vao = () => { say([]); setInn(true); scrollTo(0, 0); room.current?.phone("nghi"); room.current?.go("mo"); };
  // nghe xong câu cuối (hoặc bấm Đóng) thì tự vào lớp
  useEffect(() => { if (alo && !inn && !busy) vao(); }, [alo, inn, busy]); // eslint-disable-line
  const t = TIMELINE[k];
  return (
    <main className="lop">
      <div className="lop-gl" ref={host} onClick={chamMay} aria-hidden />
      {state === "tai" && <p className="lop-tai" role="status">Đang mở cửa lớp…</p>}
      {state === "loi" && <p className="lop-loi">Máy này không chạy được 3D, nên mình xem bản chữ nha.</p>}
      {cho && keu !== null && <button className="lop-chuong" onClick={() => { if (im) setIm(false); else if (keu) setIm(true); }}>{im ? "Bật chuông" : keu ? "Tắt chuông" : "Chạm để nghe chuông"}</button>}
      {!inn && state === "xong" && <div className="lop-vao">{alo
        ? <button className="phu" onClick={vao}>Biết rồi, cho vô lớp đi</button>
        : <><h1>Ban tổ chức đang gọi bạn</h1><p>Năm nào cũng gặp, nhưng năm nay tròn 10 năm.</p><button className="nut" onClick={nhac}>Nhấc máy</button><button className="phu" onClick={() => egg("khongnghe")}>Giả bộ không nghe</button></>}</div>}
      {inn && <div className="lop-cuon" onClick={(e) => { if ((e.target as HTMLElement).closest("button,form,.the")) return; room.current?.tap(e.clientX, e.clientY); }}>
        <section id="mo" data-stop="mo"><div className="the nho"><h1><Logo>12A4</Logo> xin mời vào lớp</h1><p>{EVENT.years}, {EVENT.school}. Vuốt lên để đi quanh phòng.</p></div></section>
        <section id="thiep" data-stop="thiep"><div className="the"><h2>Có ai để thiệp trên bàn bạn</h2><Hen /><p>Mặc trắng, đen hoặc be.</p><button className="nut" onClick={() => at("sukien")}>Hỏi hai đứa trên bục giảng</button></div></section>
        <section id="timeline" data-stop="timeline" className="dai"><div className="the dinh" key={k}><p className="gio">{t.time}</p><h2>{t.title}</h2><p>{t.note}</p><div className="cham">{TIMELINE.map((x, i) => <i key={x.time} className={i === k ? "on" : ""} />)}</div></div></section>
        <section id="album" data-stop="album" className="vua"><div className="the"><h2>Tường cuối lớp</h2><p>Chạm vào ảnh trên tường để xem gần.</p></div></section>
        <section id="tro" data-stop="tro" className="vua"><div className="the"><h2>Máy bay giấy tiên tri</h2><p className="boi" aria-live="polite">{f ?? "Phóng lên bảng, nó sẽ nói cho nghe."}</p><button className="nut" onClick={() => { room.current?.throwPlane(); setTimeout(() => setF((o) => pick(FORTUNES, o)), 1100); }}>Phóng</button></div></section>
        <section id="rsvp" data-stop="rsvp" className="vua"><div className="the to"><h2>Chỗ này của bạn</h2><p>Bạn tới hay không, chỗ này vẫn là của bạn.</p><Rsvp legend="Điểm danh" send="Dạ có!" /></div></section>
        <section id="ket" data-stop="ket"><div className="the"><button className="dem" onClick={() => { if (++n.current === 3) { n.current = 0; egg("dongho"); } }}>{c.d} ngày {c.h}:{c.m}:{c.s}</button><p>{c.ready && countdownLine(c.days)}</p><h2>{CLOSING}</h2><Hen gon nhac={false} /><div className="hang"><button className="nut" onClick={() => at("ket")}>Tan học</button><SecretPetal /></div></div></section>
      </div>}
      <dialog ref={dlg} className="lop-dlg" onClick={() => dlg.current?.close()}><img src={photoUrl(PHOTOS[ph])} alt={PHOTOS[ph].caption} /><p>{PHOTOS[ph].caption}</p><button className="nut">Treo lại</button></dialog>
    </main>
  );
}
export default function Lop() { return <Stage look="lop"><Inner /></Stage>; }
