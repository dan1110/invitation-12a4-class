"use client";
import { useCallback, useEffect, useState } from "react";

type DiemDanh = { ten: string; tt: "co" | "chua" | "vang"; cung: number; loi: string; luc: string; ln?: "cho" | "hien" | "an" };
type Phieu = { nguoiBau: string; chon: string; luc: string };
type Data = { rsvp: Record<string, DiemDanh>; hienNgay: boolean; phieu: Record<"layout" | "social", Record<string, Phieu>>; mo: boolean; ds: string[] };
const TT = { co: "Có mặt", chua: "Chưa chắc", vang: "Vắng có phép" };
const GIAI = { layout: "The Layout Legend", social: "The Social Butterfly" };
const gio = (s: string) => new Date(s).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

export function Btc({ canhBao }: { canhBao: boolean }) {
  const [d, setD] = useState<Data | null>(null), [loi, setLoi] = useState(""), [tab, setTab] = useState<"rsvp" | "nhan" | "bau" | "ds">("rsvp"), [dsGo, setDsGo] = useState<string | null>(null);
  const tai = useCallback(async () => { const r = await fetch("/api/btc", { cache: "no-store" }); const j = await r.json(); if (!r.ok) { setLoi(j.loi ?? "Lỗi"); return; } setD(j); setLoi(""); }, []);
  useEffect(() => { tai(); }, [tai]);
  const lam = async (b: object) => { const r = await fetch("/api/btc", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }); if (!r.ok) setLoi((await r.json()).loi ?? "Lỗi"); await tai(); };
  if (!d) return <main className="btc"><p>{loi || "Đang tải…"}</p></main>;
  const rs = Object.entries(d.rsvp).sort((a, b) => b[1].luc.localeCompare(a[1].luc)), dem = (t: string) => rs.filter(([, x]) => x.tt === t);
  const khach = dem("co").reduce((n, [, x]) => n + 1 + x.cung, 0), cho = rs.filter(([, x]) => x.ln === "cho");
  const csv = () => { const dong = [["Tên", "Trả lời", "Đi cùng", "Lời nhắn", "Lúc"], ...rs.map(([, x]) => [x.ten, TT[x.tt], x.cung, x.loi, gio(x.luc)])].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + dong], { type: "text/csv" })); a.download = "diem-danh-12a4.csv"; a.click(); };
  const dem2 = (g: "layout" | "social") => Object.entries(Object.values(d.phieu[g]).reduce<Record<string, number>>((o, p) => ({ ...o, [p.chon]: (o[p.chon] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  return (
    <main className="btc">
      <header><h1>BTC 12A4</h1><button onClick={tai}>Tải lại</button></header>
      {canhBao && <p className="canh">Đang chạy trên máy, chưa đặt ADMIN_PASSWORD nên trang này mở. Lên Vercel phải đặt mật khẩu thì mới vào được.</p>}
      {loi && <p className="canh" role="alert">{loi}</p>}
      <nav>{([["rsvp", `Điểm danh (${rs.length})`], ["nhan", `Lời nhắn${cho.length ? ` · ${cho.length} chờ xem` : ""}`], ["bau", "Bình chọn"], ["ds", `Danh sách lớp (${d.ds.length})`]] as const).map(([k, t]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{t}</button>)}</nav>

      {tab === "rsvp" && <section>
        <div className="so"><p><b>{dem("co").length}</b>có mặt</p><p><b>{khach}</b>tổng khách (kể người đi cùng)</p><p><b>{dem("chua").length}</b>chưa chắc</p><p><b>{dem("vang").length}</b>vắng có phép</p></div>
        <button onClick={csv}>Tải file Excel (CSV)</button>
        <table><thead><tr><th>Tên</th><th>Trả lời</th><th>Đi cùng</th><th>Lời nhắn</th><th>Lúc</th><th /></tr></thead><tbody>
          {rs.map(([id, x]) => <tr key={id}><td>{x.ten}</td><td className={x.tt}>{TT[x.tt]}</td><td>{x.cung || ""}</td><td>{x.loi}</td><td>{gio(x.luc)}</td><td><button onClick={() => confirm(`Xoá câu trả lời của ${x.ten}?`) && lam({ viec: "xoa-rsvp", id })}>Xoá</button></td></tr>)}
        </tbody></table></section>}

      {tab === "nhan" && <section>
        <p>Lời nhắn trong form điểm danh: <b>{d.hienNgay ? "HIỆN NGAY lên góc màn hình" : "CHỜ BTC bấm “Cho hiện”"}</b>. Tên và việc có mặt thì luôn hiện ngay.</p>
        <button onClick={() => lam({ viec: "hienngay", mo: !d.hienNgay })}>{d.hienNgay ? "Đổi sang: chờ BTC xem trước" : "Đổi sang: hiện ngay, không cần xem"}</button>
        {(["cho", "hien", "an"] as const).map((t) => { const ds = rs.filter(([, x]) => x.loi && x.ln === t); return <div key={t}><h2>{{ cho: "Chờ xem", hien: "Đang hiện", an: "Đã ẩn" }[t]} ({ds.length})</h2>
          {ds.map(([id, x]) => <article key={id} className="lb"><p><b>{x.ten}</b> · {TT[x.tt]} · {gio(x.luc)}</p><p>{x.loi}</p><div>{t !== "hien" && <button className="chinh" onClick={() => lam({ viec: "hien", id })}>Cho hiện</button>}{t !== "an" && <button onClick={() => lam({ viec: "an", id })}>Ẩn</button>}<button onClick={() => confirm(`Xoá hẳn câu trả lời của ${x.ten}?`) && lam({ viec: "xoa-rsvp", id })}>Xoá</button></div></article>)}</div>; })}</section>}

      {tab === "bau" && <section>
        <p>Bình chọn đang <b>{d.mo ? "MỞ" : "ĐÓNG"}</b>. Khách chỉ bầu được khi mở. Mỗi máy một phiếu mỗi giải.</p>
        <button className="chinh" onClick={() => lam({ viec: "binhchon", mo: !d.mo })}>{d.mo ? "Đóng bình chọn" : "Mở bình chọn"}</button>
        {(["layout", "social"] as const).map((g) => <div key={g}><h2>{GIAI[g]} ({Object.keys(d.phieu[g]).length} phiếu)</h2>
          <ol className="bxh">{dem2(g).map(([ten, n]) => <li key={ten}><b>{ten}</b> {n} phiếu</li>)}</ol>
          <details><summary>Xem từng phiếu</summary><table><tbody>{Object.entries(d.phieu[g]).map(([may, p]) => <tr key={may}><td>{p.nguoiBau}</td><td>→ {p.chon}</td><td>{gio(p.luc)}</td><td><button onClick={() => confirm("Huỷ phiếu này?") && lam({ viec: "xoa-phieu", giai: g, id: may })}>Huỷ</button></td></tr>)}</tbody></table></details></div>)}
      </section>}

      {tab === "ds" && <section><p className="nho">Mỗi dòng một tên (hoặc cách nhau bằng dấu phẩy). Khách gõ tên sẽ được gợi ý từ đây, và bình chọn chỉ chọn được người trong danh sách. Để trống thì khách tự gõ.</p>
        <textarea rows={14} value={dsGo ?? d.ds.join("\n")} onChange={(e) => setDsGo(e.target.value)} />
        <button className="chinh" disabled={dsGo === null} onClick={async () => { await lam({ viec: "danhsach", ds: dsGo }); setDsGo(null); }}>Lưu danh sách</button></section>}
    </main>
  );
}
