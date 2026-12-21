"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EGGS, MCS, SCRIPTS, SPOTS, TONES, type Spot, type Tone } from "@/content/mc";
import { readLS, writeLS } from "@/shared/Stage";
import { Mc } from "@/shared/Mc";
import "./hub.css";

const MAU = [
  { k: "A", slug: "cuon-bang", ten: "Cuốn băng 12A4", y: "Web là một bộ phim cũ. Xem trailer, xé vé, tua băng từ 16:00 tới 5 giờ sáng, rửa ảnh từ phim âm bản.", hay: "Lên hình mạnh nhất, chữ to, dễ xem", kho: "Không có 3D", may: "Nhẹ" },
  { k: "B", slug: "so-dau-bai", ten: "Sổ đầu bài", y: "Mực tím, giấy ô ly, giấy mời, điểm danh. Lịch tiệc nằm trong sổ đầu bài, ảnh rải trên mặt bàn kéo được.", hay: "Đậm chất học trò Việt Nam, nhiều trò nhất", kho: "Không có 3D", may: "Nhẹ" },
  { k: "C", slug: "lop-hoc", ten: "Lớp học lúc 4 giờ chiều", y: "Điện thoại trên bàn giáo viên reo, nhấc máy rồi bước vào phòng học 3D. Vuốt tới đâu, trời ngoài cửa sổ tối dần tới đó.", hay: "Nhập vai nhất, hai MC đứng ngay bục giảng", kho: "Nặng nhất, máy yếu có thể chậm", may: "Nặng" },
  { k: "D", slug: "thiep-noi", ten: "Thiệp nổi", y: "BTC gọi điện, bạn nhấc máy rồi mở thiệp. Mỗi lần lật trang, một cảnh giấy tự dựng lên.", hay: "Đúng chất thiệp mời nhất, gọn trong 5 trang", kho: "Ít chỗ cho nội dung dài", may: "Vừa" },
];
const PHAN = [["mo", "Mở đầu"], ["thiep", "Thiệp mời"], ["timeline", "Timeline"], ["album", "Tường ký ức"], ["tro", "Trò chơi"], ["rsvp", "Điểm danh"], ["ket", "Kết thúc"]] as const;
const CHON = ["Tổng thể", ...PHAN.map((p) => p[1]), "Kiểu MC"];

function May({ i, set, phan }: { i: number; set: (n: number) => void; phan: string }) {
  const m = MAU[i];
  return <div className="may"><select aria-label="Chọn mẫu" value={i} onChange={(e) => set(+e.target.value)}>{MAU.map((x, n) => <option key={x.k} value={n}>{x.k}. {x.ten}</option>)}</select>
    <iframe key={m.slug + phan} src={`/preview/${m.slug}?embed=1#${phan}`} title={m.ten} loading="lazy" /></div>;
}

export function Hub() {
  const [a, setA] = useState(3), [b, setB] = useState(2), [phan, setPhan] = useState("thiep"), [so, setSo] = useState(false);
  const [spot, setSpot] = useState<Spot>("mo"), [pick, setPick] = useState<Record<string, string>>({}), [eggs, setEggs] = useState<string[]>([]), [msg, setMsg] = useState("");
  useEffect(() => { setPick(readLS("chon", {})); const f = () => setEggs(readLS("eggs", [])); f(); addEventListener("focus", f); addEventListener("storage", f); return () => { removeEventListener("focus", f); removeEventListener("storage", f); }; }, []);
  const choose = (k: string, v: string) => { const n = { ...pick }; if (n[k] === v) delete n[k]; else n[k] = v; setPick(n); writeLS("chon", n); setMsg(""); };
  const text = [...CHON, ...Object.values(SPOTS).map((s) => `Lời MC, ${s}`)].filter((k) => pick[k]).map((k) => `${k}: ${pick[k]}`).join("\n");
  const copy = async () => { try { await navigator.clipboard.writeText(text); setMsg("Đã chép. Dán vào khung chat là xong."); } catch { setMsg("Máy không cho chép tự động, bôi đen phần chữ ở trên rồi chép tay nha."); } };
  return (
    <main className="hub">
      <header><h1>Bốn cách mời cùng một lớp</h1><p>Mở từng mẫu bằng điện thoại là đúng nhất. Trong mẫu có nút đổi độ bựa của hai MC.</p></header>
      <section className="mau">{MAU.map((m) => <article key={m.k}><Link href={`/preview/${m.slug}`} aria-label={`Mở mẫu ${m.ten}`}><img src={`/preview/${m.slug}.jpg`} alt="" width={390} height={700} /></Link><div><h2>{m.k}. {m.ten}</h2><p>{m.y}</p><p><b>Được:</b> {m.hay}. <b>Mất:</b> {m.kho}. <b>Độ nặng:</b> {m.may}.</p><Link className="mo-nut" href={`/preview/${m.slug}`}>Mở mẫu {m.k}</Link></div></article>)}</section>

      <section className="ss"><h2>Đặt cạnh nhau</h2><div className="tabs">{PHAN.map(([k, v]) => <button key={k} className={phan === k ? "on" : ""} onClick={() => setPhan(k)}>{v}</button>)}</div>
        {so ? <div className="hai"><May i={a} set={setA} phan={phan} /><May i={b} set={setB} phan={phan} /></div> : <button className="mo-nut" onClick={() => setSo(true)}>Bật so sánh hai mẫu</button>}</section>

      <section className="mc-duyet"><h2>Duyệt lời thoại hai MC</h2><div className="tabs">{Object.entries(SPOTS).map(([k, v]) => <button key={k} className={spot === k ? "on" : ""} onClick={() => setSpot(k as Spot)}>{v}</button>)}</div>
        <div className="kb">{(Object.keys(TONES) as Tone[]).map((t) => { const key = `Lời MC, ${SPOTS[spot]}`, on = pick[key] === TONES[t]; return <article key={t} className={on ? "on" : ""}><h3>{TONES[t]}</h3>{SCRIPTS[spot][t].map((l, i) => <div key={i} className={`cau w${l.who}`}><Mc who={l.who} mood={l.mood} /><p><small>{MCS[l.who].name}</small>{l.text}</p></div>)}<button onClick={() => choose(key, TONES[t])} aria-pressed={on}>{on ? "Đã chọn" : "Chọn bản này"}</button></article>; })}</div></section>

      <section className="chon"><h2>Chốt đơn</h2><p>Được trộn: ví dụ mở đầu của A, timeline của B.</p>
        <div className="bang">{CHON.map((k) => <div key={k}><b>{k}</b>{MAU.map((m) => <button key={m.k} aria-label={`${k}: mẫu ${m.k}`} aria-pressed={pick[k] === m.k} className={pick[k] === m.k ? "on" : ""} onClick={() => choose(k, m.k)}>{m.k}</button>)}</div>)}</div>
        {text ? <><pre>{text}</pre><button className="mo-nut" onClick={copy}>Chép lựa chọn</button></> : <p>Chưa chọn gì hết. Từ từ, không ai hối.</p>}<p role="status">{msg}</p></section>

      <section className="trung"><h2>Trứng phục sinh: tìm được {eggs.length}/{Object.keys(EGGS).length}</h2><ul>{Object.entries(EGGS).map(([k, e]) => <li key={k} className={eggs.includes(k) ? "on" : ""}>{e.hint}</li>)}</ul></section>
    </main>
  );
}
