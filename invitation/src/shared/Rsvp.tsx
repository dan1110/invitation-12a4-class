"use client";
import { useEffect, useState } from "react";
import { RSVP, type RsvpStatus } from "@/content/event";
import { goi, OTen } from "./goi";

type Cua = { ten: string; tt: RsvpStatus; cung: number; loi: string };
export function Rsvp({ onDone, send = "Gửi", legend = "Bạn có tới không?" }: { onDone?: (s: RsvpStatus, name: string) => void; send?: string; legend?: string }) {
  const [st, setSt] = useState<RsvpStatus>("co"), [cu, setCu] = useState<Cua | null>(null), [sua, setSua] = useState(false), [cho, setCho] = useState(false);
  const [ds, setDs] = useState<string[]>([]), [loi, setLoi] = useState(""), [dang, setDang] = useState(false);
  useEffect(() => { goi<{ cua: Cua | null; ds: string[] }>("/api/rsvp").then((j) => { setDs(j.ds); if (j.cua) { setCu(j.cua); setSt(j.cua.tt); } }).catch(() => {}); }, []);
  if (cu && !sua)
    return <div className="rs rs-done" role="status"><p><b>{cu.ten}</b>, {RSVP[cu.tt].done.charAt(0).toLowerCase() + RSVP[cu.tt].done.slice(1)}</p><button className="rs-send" onClick={() => setSua(true)}>Sửa lại</button><p className="rs-note">{cho ? "Tên bạn đã nhảy lên góc màn hình. Lời nhắn đợi BTC xem xíu rồi hiện." : "Tên bạn đã nhảy lên góc màn hình của cả lớp."} Đổi ý thì bấm “Sửa lại”.</p></div>;
  return (
    <form className="rs" onSubmit={async (e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget), ten = String(f.get("ten")).trim(); if (!ten || dang) return;
      setDang(true); setLoi("");
      try { const j = await goi<{ cua: Cua; choDuyet: boolean }>("/api/rsvp", { ten, tt: st, cung: f.get("cung") ?? 0, loi: f.get("loi") }); setCu(j.cua); setCho(j.choDuyet); setSua(false); onDone?.(st, ten); }
      catch (x) { setLoi((x as Error).message); } finally { setDang(false); }
    }}>
      <fieldset><legend>{legend}</legend>
        {(Object.keys(RSVP) as RsvpStatus[]).map((k) => (
          <label key={k} className={`rs-opt ${st === k ? "on" : ""}`}><input type="radio" name="st" value={k} checked={st === k} onChange={() => setSt(k)} />{RSVP[k].label}</label>
        ))}
      </fieldset>
      <label className="f">Tên bạn<OTen ds={ds} id="ds-rsvp" name="ten" required maxLength={60} defaultValue={cu?.ten} placeholder={ds.length ? "Gõ vài chữ là tên hiện ra" : undefined} /></label>
      {st !== "vang" && <label className="f">Đi cùng mấy người<input name="cung" type="number" inputMode="numeric" min={0} max={9} defaultValue={cu?.cung ?? 0} /></label>}
      <label className="f">{st === "vang" ? "Lời nhắn để tụi này đọc giữa bàn tiệc" : "Nhắn gì cho lớp"}<textarea name="loi" rows={2} maxLength={300} defaultValue={cu?.loi} placeholder="Nhắn một câu, cả lớp sẽ thấy" /></label>
      {loi && <p className="rs-loi" role="alert">{loi}</p>}
      <button className="rs-send" disabled={dang}>{dang ? "Đang gửi…" : send}</button>
      <p className="rs-note">Tên và lời nhắn sẽ nhảy lên góc màn hình cho cả lớp thấy.</p>
    </form>
  );
}
