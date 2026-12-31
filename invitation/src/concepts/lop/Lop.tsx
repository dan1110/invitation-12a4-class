"use client";
import { Hen } from "@/shared/Hen";
import { useEffect, useRef, useState } from "react";
import { CAM_ON, CLOSING, EVENT, GIAI, GIAI_NOTE, TIMELINE, countdownLine } from "@/content/event";
import { BAT_MC, FORTUNES, KIEM_TRA, LIXI } from "@/content/mc";
import { PHOTOS, photoUrl } from "@/content/media";
import { Logo, SecretPetal, Stage, useStage } from "@/shared/Stage";
import { pick, useCountdown } from "@/shared/hooks";
import { Rsvp } from "@/shared/Rsvp";
import { BinhChon } from "@/shared/BinhChon";
import { TinNhay } from "@/shared/TinNhay";
import { reo, type Chuong } from "@/shared/chuong";
import { amTat, batNhac, nhacTT, theoDoiNhac } from "@/shared/am";
import { hasGL } from "@/shared/three";
import { buildRoom, type Room } from "./room";
import CHIEU from "@/content/chieu.json";
import "./lop.css";
import "./mem.css";

/** Slide cảm ơn: ảnh đã duyệt, chuyển mờ dần, không cắt mất mặt ai (nền là chính ảnh đó làm mờ). */
function Chieu({ i }: { i: number }) {
  const [da, setDa] = useState<number[]>([]);
  useEffect(() => { setDa((o) => (o.includes(i) ? o : [...o.slice(-2), i])); const n = new Image(); n.src = CHIEU[(i + 1) % CHIEU.length].src; }, [i]);
  return (
    <div className="chieu" aria-hidden>
      {da.map((k) => <figure key={k} className={k === i ? "on" : ""}><img className="mo" src={CHIEU[k].src} alt="" /><div className="khung"><img className="ro" src={CHIEU[k].src} width={CHIEU[k].w} height={CHIEU[k].h} alt="" /></div></figure>)}
      <p className="chieu-so">{i + 1}/{CHIEU.length}</p>
    </div>
  );
}

function LiXi() {
  const [mo, setMo] = useState(-1), [loc, setLoc] = useState("");
  return (<>
    <div className="lixi">{[0, 1, 2].map((i) => <button key={i} className={mo === i ? "on" : mo >= 0 ? "mo" : ""} disabled={mo >= 0} onClick={() => { setMo(i); setLoc((o) => pick(LIXI, o)); }} aria-label={`Bao lì xì ${i + 1}`}><span>Lộc</span></button>)}</div>
    <p className="boi" aria-live="polite">{mo >= 0 ? loc : "Chọn một bao. Bên trong là lộc, không phải tiền."}</p>
    {mo >= 0 && <button className="phu" onClick={() => setMo(-1)}>Bốc bao khác</button>}
  </>);
}

function KiemTra() {
  const { egg } = useStage(); const [i, setI] = useState(0), [chon, setChon] = useState(-1), [diem, setDiem] = useState(0);
  const xong = i >= KIEM_TRA.length, q = KIEM_TRA[i];
  if (xong) return (<><p className="gio">{diem}/{KIEM_TRA.length} câu đúng</p><p>{diem === KIEM_TRA.length ? "Thuộc bài. Được về chỗ, cả lớp vỗ tay." : diem * 2 >= KIEM_TRA.length ? "Qua môn. Về chỗ ngồi đi." : "Bị ghi tên vô sổ đầu bài. Giỡn thôi, đọc lại thiệp nha."}</p><button className="nut" onClick={() => { setI(0); setChon(-1); setDiem(0); }}>Làm lại</button></>);
  return (<>
    <p className="mo">Câu {i + 1}/{KIEM_TRA.length}</p><p className="hoi">{q.q}</p>
    <div className="dapan">{q.options.map((o, j) => <button key={o} disabled={chon >= 0} className={chon < 0 ? "" : j === q.answer ? "dung" : j === chon ? "sai" : ""} onClick={() => { setChon(j); if (j === q.answer) setDiem((d) => d + 1); else if (i === 0) egg("nham"); }}>{o}</button>)}</div>
    {chon >= 0 && <><p aria-live="polite">{chon === q.answer ? "Đúng. Ngồi xuống." : "Sai rồi, mà vẫn cho ngồi."}</p><button className="nut" onClick={() => { setI(i + 1); setChon(-1); }}>{i + 1 < KIEM_TRA.length ? "Câu tiếp" : "Xem điểm"}</button></>}
  </>);
}

function Inner() {
  const host = useRef<HTMLDivElement>(null), room = useRef<Room | null>(null), dlg = useRef<HTMLDialogElement>(null), n = useRef(0);
  const [qua, setQua] = useState(-1), [choi, setChoi] = useState(false), [bat, setBat] = useState(0), [cho2, setCho2] = useState("mo"); const batRef = useRef(() => {});
  const [state, setState] = useState<"tai" | "xong" | "loi">("tai"), [inn, setInn] = useState(false), [alo, setAlo] = useState(false), [k, setK] = useState(0), [ph, setPh] = useState(0), [f, setF] = useState<string>();
  const { at, egg, say, busy, line } = useStage(); const c = useCountdown(); const atR = useRef(at); atR.current = at;

  useEffect(() => {
    if (!hasGL()) { setState("loi"); setInn(true); return; }
    let dead = false;
    buildRoom(host.current!, (i) => { setPh(i); dlg.current?.showModal(); }, (i) => quaRef.current(i), () => batRef.current()).then((r) => {
      if (dead) { r.dispose(); return; } room.current = r; setState("xong");
      if (location.hash && location.hash !== "#mo") { setInn(true); r.phone("nghi"); r.intro(false); batNhac(); setTimeout(() => { document.querySelector(location.hash)?.scrollIntoView(); setTimeout(() => r.jump(), 150); }, 60); }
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
      r?.go(id); setCho2(id);
      const tl = document.getElementById("timeline")!, b = tl.getBoundingClientRect(), p = Math.max(0, Math.min(0.999, -b.top / (b.height - innerHeight))), i = Math.floor(p * 5); setK(i);
      r?.hour(id === "timeline" ? [16, 17, 18.8, 21.5, 24][i] : ({ mo: 16, thiep: 16, giai: 17.2, album: 17, tro: 17.4, lixi: 17.8, kiemtra: 18.3, batmc: 18.8, rsvp: 19.2, camon: 19.8, ket: 20 } as Record<string, number>)[id] ?? 17.4);
      if (id === "timeline" && !told) { told = true; atR.current("timeline"); }
    };
    let hen = 0; const g = () => { if (!hen) hen = requestAnimationFrame(() => { hen = 0; f(); }); }; // mỗi khung hình tính một lần, đỡ giật khi lướt
    f(); addEventListener("scroll", g, { passive: true }); addEventListener("resize", g); return () => { cancelAnimationFrame(hen); removeEventListener("scroll", g); removeEventListener("resize", g); };
  }, [inn]);
  const nhac = () => { if (alo || inn || state !== "xong") return; setAlo(true); room.current?.phone("nghe"); room.current?.go("nghe"); at("goi"); batNhac(); };
  const vao = () => { say([]); setInn(true); scrollTo(0, 0); room.current?.phone("nghi"); room.current?.go("mo"); room.current?.intro(true); batNhac(); };
  // Bắt MC 2: rời khỏi đoạn này là trò tự dừng
  const dungChoi = () => { setChoi(false); room.current?.hide(false); };
  batRef.current = () => { const n = bat + 1; setBat(n); if (n >= 3) { room.current?.party(); dungChoi(); say(BAT_MC); } };
  // mở hộp quà: chờ trống dồn xong mới hiện tên giải
  const [dang, setDang] = useState(-1), [tat, setTat] = useState(false), hen = useRef(0), quaRef = useRef((i: number) => {});
  quaRef.current = (i) => { if (dang >= 0) return; setQua(-1); setDang(i); room.current?.gift(i); clearTimeout(hen.current); hen.current = window.setTimeout(() => { setQua(i); setDang(-1); }, 1600); };
  useEffect(() => { setTat(amTat()); return () => clearTimeout(hen.current); }, []);
  // trạng thái nhạc để hiện dòng nhắc; nhạc vừa vang thì nhắc chỗ tắt trong vài giây
  const [nt, setNt] = useState({ keu: false, cho: false, coFile: true }), [moi, setMoi] = useState(false);
  useEffect(() => { let truoc = false, h = 0; const f = () => { const x = nhacTT(); setNt(x); if (x.keu && !truoc) { setMoi(true); clearTimeout(h); h = window.setTimeout(() => setMoi(false), 4500); } truoc = x.keu; }; f(); const bo = theoDoiNhac(f); return () => { bo(); clearTimeout(h); }; }, []);
  useEffect(() => { if (choi && cho2 !== "batmc") dungChoi(); }, [cho2, choi]); // eslint-disable-line
  const g = GIAI[qua];
  // tới phần cảm ơn thì chạy slide, 4 giây một tấm; câu cảm ơn đổi theo
  const [sl, setSl] = useState(0), chieu = inn && cho2 === "camon" && CHIEU.length > 0;
  useEffect(() => { if (!chieu) return; const t = setInterval(() => { if (!document.hidden) setSl((x) => (x + 1) % CHIEU.length); }, 1200); return () => clearInterval(t); }, [chieu]);
  // nghe xong câu cuối (hoặc bấm Đóng) thì tự vào lớp
  useEffect(() => { if (alo && !inn && !busy) vao(); }, [alo, inn, busy]); // eslint-disable-line
  const t = TIMELINE[k];
  return (
    <main className="lop">
      <div className="lop-gl" ref={host} onClick={chamMay} aria-hidden />
      {state === "tai" && <p className="lop-tai" role="status">Đang mở cửa lớp…</p>}
      {state === "loi" && <p className="lop-loi">Máy này không chạy được 3D, nên mình xem bản chữ nha.</p>}
      {cho && keu !== null && <button className="lop-chuong chu-dai" onClick={() => { if (im) setIm(false); else if (keu) setIm(true); }}>{im ? "Bật chuông" : keu ? "Tắt chuông" : "Chạm để nghe chuông"}</button>}
      {!inn && state === "xong" && <div className="lop-vao">{alo
        ? <button className="phu" onClick={vao}>Biết rồi, cho vô lớp đi</button>
        : <><h1>Ban tổ chức đang gọi bạn</h1><p>Năm nào cũng gặp, nhưng năm nay tròn 10 năm.</p><button className="nut" onClick={nhac}>Nhấc máy</button><button className="phu" onClick={() => egg("khongnghe")}>Giả bộ không nghe</button></>}</div>}
      {chieu && <Chieu i={sl} />}
      {(inn || alo) && <button className="lop-chuong" onClick={() => setTat(amTat(!tat))}>{tat ? (nt.coFile ? "♪ Bật nhạc" : "Bật tiếng") : (nt.coFile ? "♪ Tắt nhạc" : "Tắt tiếng")}</button>}
      {inn && !tat && (nt.cho || moi) && <p className="lop-nhac" role="status">{nt.cho ? "Chạm bất kỳ đâu để bật nhạc" : "♪ Đang phát nhạc. Chạm nút góc trên để tắt"}</p>}
      {inn && <div className="lop-cuon" onClick={(e) => { if ((e.target as HTMLElement).closest("button,form,.the")) return; room.current?.tap(e.clientX, e.clientY); }}>
        <section id="mo" data-stop="mo"><div className="the nho"><h1><Logo>12A4</Logo> xin mời vào lớp</h1><p>{EVENT.years}, {EVENT.school}. Vuốt lên để đi quanh phòng.</p></div></section>
        <section id="thiep" data-stop="thiep"><div className="the"><h2>Có ai để thiệp trên bàn bạn</h2><Hen /><p>Mặc trắng, đen hoặc be.</p><button className="nut" onClick={() => at("sukien")}>Hỏi hai đứa trên bục giảng</button></div></section>
        <section id="timeline" data-stop="timeline" className="dai"><div className="the dinh" key={k}><p className="gio">{t.time}</p><h2>{t.title}</h2><p>{t.note}</p><div className="cham">{TIMELINE.map((x, i) => <i key={x.time} className={i === k ? "on" : ""} />)}</div></div></section>
        <section id="giai" data-stop="giai" className="vua"><div className="the"><p className="mo">Phần đặc biệt</p><h2>Ba hộp quà, ba giải</h2>
          {dang >= 0 ? <><p className="gio">Hộp {dang + 1}…</p><p>Trống dồn… tèn ten!</p></> : g ? <><p className="gio">{g.ten}</p><p><b>{g.viet}.</b> {g.ai}</p><p>{g.chon} {g.vui}</p></> : <p>Chạm vào từng hộp quà để mở.</p>}
          <div className="hang chip3">{GIAI.map((x, i) => <button key={x.ten} className={qua === i ? "on" : ""} aria-pressed={qua === i} onClick={() => quaRef.current(i)}>Hộp {i + 1}</button>)}</div>
          <p className="mo">{GIAI_NOTE}</p><BinhChon /><button className="phu" onClick={() => at("giai")}>Nghe MC nói về giải</button></div></section>
        <section id="album" data-stop="album" className="vua"><div className="the"><h2>Tường cuối lớp</h2><p>Chạm vào ảnh trên tường để xem gần.</p></div></section>
        <section id="tro" data-stop="tro" className="vua"><div className="the"><p className="mo">Giờ ra chơi, trò 1</p><h2>Máy bay giấy tiên tri</h2><p className="boi" aria-live="polite">{f ?? "Phóng lên bảng, nó sẽ nói cho nghe."}</p><button className="nut" onClick={() => { room.current?.throwPlane(); setTimeout(() => setF((o) => pick(FORTUNES, o)), 1100); }}>Phóng</button></div></section>
        <section id="lixi" data-stop="lixi" className="vua"><div className="the"><p className="mo">Giờ ra chơi, trò 2</p><h2>Bốc lì xì Mùng 4</h2><LiXi /></div></section>
        <section id="kiemtra" data-stop="kiemtra" className="vua"><div className="the"><p className="mo">Giờ ra chơi, trò 3</p><h2>Kiểm tra miệng</h2><KiemTra /></div></section>
        <section id="batmc" data-stop="batmc" className="vua"><div className="the"><p className="mo">Giờ ra chơi, trò 4</p><h2>Bắt MC 2 trốn học</h2>
          {choi ? <><p className="boi" aria-live="polite">Bắt được {bat}/3. Thấy nó ở đâu thì chạm vào đó.</p><button className="phu" onClick={dungChoi}>Thôi, tha cho nó</button></>
            : <><p>MC 2 trốn khắp lớp. Bắt đủ 3 lần là thắng.</p><button className="nut" onClick={() => { setBat(0); setChoi(true); say([]); room.current?.hide(true); }}>{bat >= 3 ? "Chơi lại" : "Bắt đầu"}</button></>}</div></section>
        <section id="rsvp" data-stop="rsvp" className="vua"><div className="the to"><h2>Chỗ này của bạn</h2><p>Bạn tới hay không, chỗ này vẫn là của bạn.</p><Rsvp legend="Điểm danh" send="Dạ có!" /></div></section>
        <section id="camon" data-stop="camon" className="dai2"><div className="the cam"><h2>{CAM_ON.title}</h2><p className="cam-cau" key={sl % CAM_ON.lines.length} aria-live="polite">{CAM_ON.lines[sl % CAM_ON.lines.length]}</p><div className="cham">{CAM_ON.lines.map((l, k) => <i key={l} className={k === sl % CAM_ON.lines.length ? "on" : ""} />)}</div><button className="phu" onClick={() => at("camon")}>Nghe hai MC cảm ơn</button></div></section>
        <section id="ket" data-stop="ket"><div className="the"><button className="dem" onClick={() => { if (++n.current === 3) { n.current = 0; egg("dongho"); } }}>{c.d} ngày {c.h}:{c.m}:{c.s}</button><p>{c.ready && countdownLine(c.days)}</p><h2>{CLOSING}</h2><Hen gon nhac={false} /><div className="hang"><button className="nut" onClick={() => at("ket")}>Tan học</button><SecretPetal /></div></div></section>
      </div>}
      <dialog ref={dlg} className="lop-dlg" onClick={() => dlg.current?.close()}><img src={photoUrl(PHOTOS[ph])} alt={PHOTOS[ph].caption} /><p>{PHOTOS[ph].caption}</p><button className="nut">Treo lại</button></dialog>
    </main>
  );
}
export default function Lop() { return <Stage look="lop"><Inner /><TinNhay /></Stage>; }
