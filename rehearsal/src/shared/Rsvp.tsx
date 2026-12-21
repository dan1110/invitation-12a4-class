"use client";
import { useState } from "react";
import { RSVP, type RsvpStatus } from "@/content/event";
import { writeLS } from "./Stage";

export function Rsvp({ onDone, send = "Gửi", legend = "Bạn có tới không?" }: { onDone?: (s: RsvpStatus, name: string) => void; send?: string; legend?: string }) {
  const [st, setSt] = useState<RsvpStatus>("co");
  const [done, setDone] = useState<string | null>(null);
  if (done !== null)
    return <div className="rs rs-done" role="status"><p><b>{done}</b>, {RSVP[st].done.charAt(0).toLowerCase() + RSVP[st].done.slice(1)}</p><button className="rs-send" onClick={() => setDone(null)}>Sửa lại</button><p className="rs-note">Bản thử: mới lưu trên máy này, chưa gửi cho ai.</p></div>;
  return (
    <form className="rs" onSubmit={(e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget), name = String(f.get("ten")).trim(); if (!name) return;
      writeLS("rsvp-thu", { name, st, guests: f.get("cung"), msg: f.get("loi") }); setDone(name); onDone?.(st, name);
    }}>
      <fieldset><legend>{legend}</legend>
        {(Object.keys(RSVP) as RsvpStatus[]).map((k) => (
          <label key={k} className={`rs-opt ${st === k ? "on" : ""}`}><input type="radio" name="st" value={k} checked={st === k} onChange={() => setSt(k)} />{RSVP[k].label}</label>
        ))}
      </fieldset>
      <label className="f">Tên bạn<input name="ten" required maxLength={60} autoComplete="name" /></label>
      {st !== "vang" && <label className="f">Đi cùng mấy người<input name="cung" type="number" inputMode="numeric" min={0} max={9} defaultValue={0} /></label>}
      <label className="f">{st === "vang" ? "Lời nhắn để tụi này đọc giữa bàn tiệc" : "Nhắn gì cho lớp"}<textarea name="loi" rows={2} maxLength={400} /></label>
      <button className="rs-send">{send}</button>
      <p className="rs-note">Bản thử: chỉ lưu trên máy này. Bản thật sẽ chờ BTC duyệt rồi mới hiện.</p>
    </form>
  );
}
