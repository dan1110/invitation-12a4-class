"use client";
import { Hen } from "@/shared/Hen";
import { useEffect, useRef, useState } from "react";
import { CLOSING, EVENT, TIMELINE, countdownLine, type RsvpStatus } from "@/content/event";
import { FORTUNES, QUIZ } from "@/content/mc";
import { PHOTOS, photoUrl } from "@/content/media";
import { Logo, SecretPetal, Stage, useStage } from "@/shared/Stage";
import { Mc } from "@/shared/Mc";
import { calm, pick, useCountdown, useSeen } from "@/shared/hooks";
import { Rsvp } from "@/shared/Rsvp";
import "./so.css";

function HoSo({ onDone }: { onDone: () => void }) {
  const [go, setGo] = useState(false); const { egg, at } = useStage();
  const ok = () => { setGo(true); setTimeout(onDone, calm() ? 0 : 1500); };
  return (
    <div className={`hs ${go ? "go" : ""}`}><div className="hs-in"><div className="hs-cover">
      <span className="hs-tab">Hồ sơ số 12A4</span>
      <p className="hs-org">{EVENT.school}<br />Phòng lưu trữ học sinh khó bảo</p>
      <h1>Cảnh báo</h1>
      <p className="hs-body">Bạn sắp vào khu vực tập trung những thành phần từng gây mất trật tự tại {EVENT.school}.</p>
      <dl><div><dt>Đối tượng</dt><dd>12A4, cả lớp, không sót đứa nào</dd></div><div><dt>Tình trạng</dt><dd>10 năm chưa cải thiện</dd></div></dl>
      <p className="hs-body">Ban tổ chức không chịu trách nhiệm nếu ký ức ùa về, cười mất kiểm soát hoặc gặp lại người yêu cũ.</p>
      <div className="hs-act"><button className="hs-ok" onClick={ok}>Tôi chấp nhận rủi ro</button><button onClick={() => egg("thoat")}>Thôi, em về</button><button onClick={() => at("canhbao")}>Hỏi MC cho chắc</button></div>
      <div className="hs-stamp" aria-hidden>Cho vào</div>
    </div></div></div>
  );
}

const Tape = () => <i className="tape" aria-hidden />;

function SoTay() {
  const { at } = useStage(); const [k, setK] = useState<number | null>(null);
  const ref = useSeen<HTMLElement>(() => at("timeline"));
  return (
    <section id="timeline" className="sd" ref={ref}><div className="paper sd-p">
      <header><h2>Sổ đầu bài</h2><p>Ngày: <u>{EVENT.lunarDate}, 09/02/2027</u> &nbsp; Lớp: <u>12A4</u></p></header>
      <div className="sd-t" role="table" aria-label="Lịch trình">
        <div className="sd-h" role="row"><span role="columnheader">Tiết</span><span role="columnheader">Giờ</span><span role="columnheader">Nội dung</span><span role="columnheader">Nhận xét</span></div>
        {TIMELINE.map((t, i) => (
          <button key={t.time} role="row" className={k === i ? "on" : ""} onClick={() => setK(k === i ? null : i)}>
            <span role="cell">{i + 1}</span><span role="cell">{t.time}</span><span role="cell" className="ink">{t.title}{k === i && <em>{t.note}</em>}</span><span role="cell" className="red">{t.grade}</span></button>))}
      </div>
      <p className="sd-f">Chạm vào từng tiết để xem lời phê. Chữ ký giáo viên: <span className="red">đã ký, hơi run tay</span></p>
      <div className="sd-mc" aria-hidden><Mc who={2} mood="cuoi" /></div>
    </div></section>
  );
}

function BanHoc() {
  const box = useRef<HTMLDivElement>(null); const z = useRef(10);
  const [seed, setSeed] = useState(0); const { say } = useStage();
  const place = (i: number) => {
    const r = (n: number) => { const x = Math.sin((i + 1) * 127.1 + (seed + 1) * 311.7 + n * 74.7) * 43758.5; return x - Math.floor(x); };
    const wideCols = 4, col = i % 2, row = Math.floor(i / 2);
    return { "--x": `${col * 46 + r(1) * 8}%`, "--y": `${row * 23.5 + r(2) * 4}%`, "--X": `${(i % wideCols) * 24 + r(1) * 4}%`, "--Y": `${Math.floor(i / wideCols) * 46 + r(2) * 9}%`, "--r": `${(r(3) - 0.5) * (seed % 2 ? 50 : 18)}deg` } as React.CSSProperties;
  };
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, sx = e.clientX, sy = e.clientY, ox = +(el.dataset.x ?? 0), oy = +(el.dataset.y ?? 0);
    el.style.zIndex = String(++z.current); el.setPointerCapture(e.pointerId); el.classList.add("held");
    const mv = (v: PointerEvent) => { const x = ox + v.clientX - sx, y = oy + v.clientY - sy; el.dataset.x = String(x); el.dataset.y = String(y); el.style.translate = `${x}px ${y}px`; };
    const up = () => { el.classList.remove("held"); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };
  const shake = (chaos: boolean) => {
    box.current?.querySelectorAll<HTMLElement>(".pol").forEach((p) => { p.dataset.x = p.dataset.y = "0"; p.style.translate = ""; });
    setSeed((s) => (chaos ? s + (s % 2 ? 2 : 1) : s + (s % 2 ? 1 : 2)));
    if (chaos) say([{ who: 1, text: "Tao vừa mới xếp xong mà!", mood: "soc" }, { who: 2, text: "Xếp chi, đời có xếp được đâu.", mood: "cuoi" }]);
  };
  return (
    <section id="album" className="bh"><h2>Mặt bàn cuối lớp</h2><p>Cầm ảnh lên, kéo đi đâu cũng được.</p>
      <div className="bh-desk" ref={box}>
        <span className="khac k1">12A4</span><span className="khac k2">cấm nhìn bài</span><span className="khac k3">ranh giới, ai qua mất tẩy</span><i className="ranh" />
        {PHOTOS.map((p, i) => <figure key={p.id} className="pol" style={place(i)} onPointerDown={drag}><Tape /><img src={photoUrl(p)} alt="" draggable={false} /><figcaption>{p.caption}</figcaption></figure>)}
        <SecretPetal className="bh-petal" />
      </div>
      <div className="bh-act"><button onClick={() => shake(true)}>Nhờ MC 2 dọn bàn</button><button onClick={() => shake(false)}>Nhờ MC 1 xếp lại</button></div>
      <p className="bh-note">Hình vẽ tạm. Ảnh thật chỉ dán lên sau khi bạn duyệt.</p>
    </section>
  );
}

function KiemTra() {
  const [a, setA] = useState<Record<number, number>>({}), [done, setDone] = useState(false), [f, setF] = useState<string>();
  const { egg } = useStage(); const score = QUIZ.filter((q, i) => a[i] === q.answer).length;
  return (
    <section id="tro" className="kt"><div className="paper kt-p"><header><h2>Kiểm tra 15 phút</h2><p>Không báo trước. Được quay bài.</p>{done && <b className="kt-diem">{score * 2.5}</b>}</header>
      <ol>{QUIZ.map((q, i) => <li key={q.q}><p>Câu {i + 1}. {q.q}</p><div>{q.options.map((o, j) => <button key={o} aria-pressed={a[i] === j} className={`${a[i] === j ? "on" : ""} ${done && j === q.answer ? "dung" : ""} ${done && a[i] === j && j !== q.answer ? "sai" : ""}`} onClick={() => { if (done) return; setA({ ...a, [i]: j }); }}>{o}</button>)}</div></li>)}</ol>
      <div className="kt-act"><button className="muc" onClick={() => { if (done) { setA({}); setDone(false); return; } if (Object.keys(a).length < QUIZ.length) { egg("nham"); return; } setDone(true); }}>{done ? "Làm lại" : "Nộp bài"}</button><button onClick={() => setF(pick(FORTUNES, f))}>Lật tờ nháp coi bói</button></div>
      {f && <p className="kt-boi" role="status">{f}</p>}
    </div></section>
  );
}

function SoDo({ you }: { you: { name: string; st: RsvpStatus } | null }) {
  const { at } = useStage(); const [seat, setSeat] = useState<number | null>(null);
  return (
    <section id="ket" className="gh"><h2>Sơ đồ chỗ ngồi</h2><p>Chọn chỗ của bạn. Không ai ngồi thế đâu.</p>
      <div className="gh-bang">Bảng đen</div>
      <div className="gh-luoi">{Array.from({ length: 40 }, (_, i) => <button key={i} className={seat === i ? "on" : ""} onClick={() => setSeat(i)} aria-label={`Chỗ số ${i + 1}`}>{seat === i ? <><b>{you?.name ?? "Bạn"}</b>{you?.st === "vang" && <small>vắng có phép</small>}</> : ""}</button>)}</div>
      <p className="gh-note">Số ghế và tên sẽ theo danh sách lớp thật khi BTC gửi.</p>
      <p className="gh-ket">{CLOSING}</p><button className="muc" onClick={() => at("ket")}>Nghe hai MC nói nốt</button>
    </section>
  );
}

function Body() {
  const { at, egg } = useStage(); const c = useCountdown(); const n = useRef(0);
  const [you, setYou] = useState<{ name: string; st: RsvpStatus } | null>(null);
  return (<>
    <header id="mo" className="bia"><div className="bia-nhan"><p>{EVENT.school}</p><h1>10 Năm<br />Thanh Xuân</h1>
      <p className="dong">Lớp: <Logo className="ink">12A4</Logo></p><p className="dong">Năm học: <span className="ink">{EVENT.years}</span></p><p className="dong">Hạnh kiểm: <span className="ink">đang xem xét lại</span></p></div>
      <div className="bia-mc" aria-hidden><Mc who={1} mood="batluc" /><Mc who={2} mood="cuoi" /></div></header>
    <section id="thiep" className="gm"><div className="paper gm-p"><Tape />
      <p className="gm-kinh">Kính gửi phụ huynh, à không, gửi chính bạn</p><h2>Giấy mời họp lớp</h2>
      <p>Mời bạn có mặt đúng:</p><Hen />
      <p>để làm rõ việc <span className="ink">10 năm rồi sao chưa chịu lớn.</span></p>
      <div className="gm-mau"><p>Đồng phục:</p>{EVENT.dress.map((d) => <span key={d.name}><svg viewBox="0 0 60 56"><path d="M20 4L4 14L10 28L16 25V54H44V25L50 28L56 14L40 4Q30 14 20 4Z" fill={d.hex} stroke="#40207a" strokeWidth="2" /></svg>{d.name}</span>)}</div>
      <div className="dau" aria-hidden>Ban tổ chức<b>12A4</b>đã đóng dấu</div>
      <button className="muc" onClick={() => at("sukien")}>Hỏi MC về vụ này</button></div>
      <button className="lich" onClick={() => { if (++n.current === 3) { n.current = 0; egg("dongho"); } }} aria-label="Lịch đếm ngược"><small>Còn</small><b key={c.d}>{c.d}</b><small>ngày {c.h}:{c.m}:{c.s}</small><em>{c.ready && countdownLine(c.days)}</em></button></section>
    <SoTay /><BanHoc /><KiemTra />
    <section id="rsvp" className="dd"><div className="paper dd-p"><h2>Đơn xin… có mặt</h2><p>Vắng cũng nộp đơn nha. Vắng có phép thì vẫn có tên trong sổ.</p>
      <Rsvp legend="Điểm danh:" send="Nộp đơn" onDone={(st, name) => setYou({ st, name })} />{you && <div className="dau dd-dau" key={you.st + you.name}>{you.st === "vang" ? "Vẫn là" : you.st === "co" ? "Đã" : "Giữ"}<b>{you.st === "vang" ? "người nhà" : you.st === "co" ? "ghi sổ" : "ghế"}</b></div>}</div></section>
    <SoDo you={you} />
  </>);
}
function Inner() {
  const [inn, setInn] = useState(false);
  useEffect(() => { if (location.hash && location.hash !== "#mo") { setInn(true); setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 300); } }, []);
  return <main className="so">{inn ? <Body /> : <HoSo onDone={() => { setInn(true); scrollTo(0, 0); }} />}</main>;
}
export default function So() { return <Stage look="so"><Inner /></Stage>; }
