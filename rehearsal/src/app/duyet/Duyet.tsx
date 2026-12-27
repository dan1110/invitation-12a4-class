"use client";
import { useEffect, useRef, useState } from "react";
import { readLS, writeLS } from "@/shared/Stage";
import "./duyet.css";

const NHAN = "ttngocdan.99@gmail.com"; // nơi nhận kết quả duyệt
const MAU = [
  { k: "A", slug: "cuon-bang", ten: "Cuốn băng", la: "Thiệp giống một bộ phim cũ về lớp mình. Có trailer, có vé xem phim, chạm vào phim âm bản thì ảnh lớp hiện ra.", hop: "Bạn thích chữ to, hoành tráng, coi như coi phim.", biet: "Hình phẳng, không có 3D. Mở nhanh trên mọi máy." },
  { k: "B", slug: "so-dau-bai", ten: "Sổ đầu bài", la: "Thiệp giống quyển sổ đầu bài hồi đi học: mực tím, giấy ô ly, bài kiểm tra 15 phút. Ảnh dán trên bàn, lấy tay kéo được.", hop: "Bạn thích cảm giác học trò, dễ thương, nhiều trò để nghịch.", biet: "Hình phẳng, không có 3D. Mở nhanh trên mọi máy." },
  { k: "C", slug: "lop-hoc", ten: "Lớp học 3D", la: "Điện thoại trên bàn giáo viên reo, nhấc máy nghe hai MC nói rồi bước vào phòng học 3D. Có mở hộp quà trao giải, bốn trò chơi giờ ra chơi và lời cảm ơn. Vuốt lên là đi quanh phòng, trời ngoài cửa sổ tối dần theo giờ tiệc.", hop: "Bạn thích cảm giác như được quay lại lớp thiệt.", biet: "Nặng nhất trong bốn mẫu, điện thoại đời cũ có thể hơi giật." },
  { k: "D", slug: "thiep-noi", ten: "Thiệp nổi 3D", la: "Có điện thoại gọi tới, nhấc máy rồi mở thiệp. Lật mỗi trang là một cảnh giấy tự dựng lên, giống thiệp nổi mua ngoài tiệm.", hop: "Bạn muốn nó ra đúng chất thiệp mời, gọn, xem lẹ.", biet: "Chỉ có 5 trang nên chứa ít nội dung hơn." },
] as const;
const MUON = [["A", "Ảnh rửa từ phim của mẫu A"], ["A", "Danh sách tên chạy cuối phim của mẫu A"], ["B", "Sổ đầu bài ghi lịch tiệc của mẫu B"], ["B", "Sơ đồ chỗ ngồi của mẫu B"], ["C", "Tường ảnh cuối lớp của mẫu C"], ["D", "Cuộc gọi lúc mở đầu của mẫu D"]] as const;
type Don = { ten: string; chon: string; note: Record<string, string>; muon: string[]; chung: string };
const CO_SAN = "Cuộc gọi lúc mở đầu của mẫu D"; // mẫu C giờ đã có sẵn cuộc gọi
const duocMuon = (chon: string, k: string, t: string) => k !== chon && !(chon === "C" && t === CO_SAN);
const RONG: Don = { ten: "", chon: "", note: {}, muon: [], chung: "" };

export function Duyet() {
  const [d, setD] = useState<Don>(RONG), [msg, setMsg] = useState(""), [chiaSe, setChiaSe] = useState(false), [thieu, setThieu] = useState(false); const gui = useRef<HTMLElement>(null), dau = useRef<HTMLElement>(null);
  useEffect(() => { setD({ ...RONG, ...readLS<Partial<Don>>("duyet", {}) }); setChiaSe(!!navigator.share); }, []);
  const sua = (x: Partial<Don>) => { const n = { ...d, ...x }; setD(n); writeLS("duyet", n); setMsg(""); setThieu(false); };
  const m = MAU.find((x) => x.k === d.chon), muon = MUON.filter(([k, t]) => duocMuon(d.chon, k, t) && d.muon.includes(t)).map(([, t]) => t);
  const chu = [`Người duyệt: ${d.ten.trim() || "(chưa ghi tên)"}`, `Mẫu được chọn: ${m ? `${m.k}, ${m.ten}` : "(chưa chọn)"}`, muon.length ? `Muốn mượn thêm:\n${muon.map((t) => `- ${t}`).join("\n")}` : "", ...MAU.filter((x) => d.note[x.k]?.trim()).map((x) => `Ghi chú mẫu ${x.k}: ${d.note[x.k].trim()}`), d.chung.trim() ? `Ghi chú chung: ${d.chung.trim()}` : ""].filter(Boolean).join("\n\n");
  const du = () => { if (m) return true; setThieu(true); dau.current?.scrollIntoView({ behavior: "smooth" }); return false; };
  const email = () => { if (!du()) return; location.href = `mailto:${NHAN}?subject=${encodeURIComponent(`Chọn thiệp 12A4: mẫu ${m!.k}, ${m!.ten}`)}&body=${encodeURIComponent(chu.replace(/\n/g, "\r\n"))}`; setMsg("Ứng dụng email đang mở. Nhớ bấm nút Gửi trong đó thì thư mới đi nha. Nếu không thấy gì mở ra, dùng nút “Chép nội dung”."); };
  const share = async () => { if (!du()) return; try { await navigator.share({ text: chu }); } catch { /* người dùng đóng bảng chia sẻ */ } };
  const chep = async () => { if (!du()) return; try { await navigator.clipboard.writeText(chu); setMsg("Đã chép. Mở Zalo hoặc Messenger, dán vào rồi gửi cho người nhờ bạn duyệt."); } catch { setMsg("Máy không cho chép tự động. Bạn bấm giữ khung chữ ở trên để chép nha."); } };
  return (
    <main className="dy">
      <header><h1>Chọn giúp lớp một tấm thiệp</h1><p>Lớp 12A4 sắp họp lớp 10 năm. Đây là bốn kiểu thiệp mời để gửi qua điện thoại. Bạn xem rồi chọn một kiểu, không cần rành máy móc gì hết.</p>
        <ol><li><b>Mở thử</b> từng mẫu, bấm và vuốt thoải mái. Xem xong thì quay lại trang này.</li><li><b>Chọn</b> một mẫu bạn thích nhất.</li><li><b>Ghi chú</b> nếu có gì muốn sửa, rồi bấm gửi ở cuối trang.</li></ol></header>

      <section className="dy-gc"><h2>Đọc cái này trước nha</h2><ul>
        <li>Đây là bản thử để chọn kiểu, chưa phải bản cuối. Bạn chỉ cần coi mình thích kiểu nào.</li><li>Ngày, giờ và địa điểm giống nhau ở cả bốn mẫu: 16:00 thứ Ba 09/02/2027, tức Mùng 4 Tết, tại Dốc Lết Beach Garden.</li>
        <li>Hai nhân vật MC đang là hình tạm. Tên cả lớp và thêm ảnh sẽ được bổ sung sau khi chọn xong.</li><li>Phần “báo có mặt” bấm thử thoải mái, chưa gửi tới ai hết.</li></ul></section>

      <section ref={dau} id="chon" className="dy-ds">{thieu && <p className="dy-thieu" role="alert">Bạn chưa chọn mẫu nào. Bấm “Chọn mẫu này” ở một trong bốn mẫu dưới đây nha.</p>}
        {MAU.map((x) => <article key={x.k} className={d.chon === x.k ? "on" : ""}>
          <a className="hinh" href={`/preview/${x.slug}`} target="_blank" rel="noreferrer" aria-label={`Mở thử mẫu ${x.k}`}><img src={`/preview/${x.slug}.jpg`} alt="" /></a>
          <div><h2>Mẫu {x.k}: {x.ten}</h2><p>{x.la}</p><p><b>Hợp nếu:</b> {x.hop}</p><p><b>Nên biết:</b> {x.biet}</p>
            <div className="dy-nut"><a className="mo-thu" href={`/preview/${x.slug}`} target="_blank" rel="noreferrer">Mở thử mẫu {x.k}</a><button className="chinh" aria-pressed={d.chon === x.k} onClick={() => sua({ chon: d.chon === x.k ? "" : x.k })}>{d.chon === x.k ? "Đang chọn mẫu này" : "Chọn mẫu này"}</button></div>
            <label>Ghi chú cho mẫu {x.k}, không bắt buộc<textarea rows={2} maxLength={600} value={d.note[x.k] ?? ""} onChange={(e) => sua({ note: { ...d.note, [x.k]: e.target.value } })} placeholder="Ví dụ: thích màu này, chữ hơi nhỏ" /></label></div></article>)}
      </section>

      <section className="dy-muon"><h2>Thích thêm món nào ở mẫu khác?</h2><p>Có thể ghép vào mẫu bạn chọn. Bỏ qua cũng được.</p>
        {MUON.filter(([k, t]) => duocMuon(d.chon, k, t)).map(([, t]) => <label key={t}><input type="checkbox" checked={d.muon.includes(t)} onChange={() => sua({ muon: d.muon.includes(t) ? d.muon.filter((y) => y !== t) : [...d.muon, t] })} />{t}</label>)}</section>

      <section ref={gui} id="gui" className="dy-gui"><h2>Gửi kết quả</h2>
        <label>Tên bạn<input value={d.ten} maxLength={60} autoComplete="name" onChange={(e) => sua({ ten: e.target.value })} /></label>
        <label>Muốn thêm, bớt hay sửa gì nữa không?<textarea rows={4} maxLength={1500} value={d.chung} onChange={(e) => sua({ chung: e.target.value })} placeholder="Ví dụ: thêm bản đồ, đổi câu chào, bớt đỏ lại" /></label>
        <p>Nội dung sẽ gửi:</p><pre>{chu}</pre>
        <div className="dy-nut"><button className="chinh" onClick={email}>Gửi qua email</button>{chiaSe && <button onClick={share}>Gửi qua Zalo, tin nhắn</button>}<button onClick={chep}>Chép nội dung</button></div><p role="status">{msg}</p></section>
    </main>
  );
}
