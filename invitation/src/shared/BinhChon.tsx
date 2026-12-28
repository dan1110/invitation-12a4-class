"use client";
import { useEffect, useState } from "react";
import { goi, OTen } from "./goi";

const GIAI = { layout: "The Layout Legend", social: "The Social Butterfly" } as const;
type G = keyof typeof GIAI;
/** Bình chọn 2 giải. BTC bật lúc đêm tiệc; mỗi máy một phiếu mỗi giải, bầu lại thì thay phiếu cũ. */
export function BinhChon() {
  const [mo, setMo] = useState<boolean | null>(null), [ds, setDs] = useState<string[]>([]), [cua, setCua] = useState<Partial<Record<G, string>>>({}), [tb, setTb] = useState(""), [dang, setDang] = useState(false);
  const tai = () => goi<{ mo: boolean; ds: string[]; cua: Partial<Record<G, string>> }>("/api/binhchon").then((j) => { setMo(j.mo); setDs(j.ds); setCua(j.cua); }).catch(() => setMo(false));
  useEffect(() => { tai(); }, []);
  if (mo === null) return null;
  if (!mo) return <p className="bc-dong">Bình chọn chưa mở. Đêm tiệc BTC bật lên là bầu được ngay ở đây.</p>;
  return (
    <form className="rs bc" onSubmit={async (e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget); if (dang) return; setDang(true); setTb("");
      try {
        for (const g of Object.keys(GIAI) as G[]) { const chon = String(f.get(g) ?? "").trim(); if (chon) await goi("/api/binhchon", { giai: g, nguoiBau: f.get("nguoiBau"), chon }); }
        setTb("Đã bỏ phiếu! Muốn đổi thì bầu lại, phiếu mới thay phiếu cũ."); tai();
      } catch (x) { setTb((x as Error).message); } finally { setDang(false); }
    }}>
      <label className="f">Tên bạn (người bầu)<OTen ds={ds} id="ds-bc1" name="nguoiBau" required maxLength={60} /></label>
      {(Object.keys(GIAI) as G[]).map((g) => <label key={g} className="f">{GIAI[g]}{cua[g] && <small> · đã bầu: {cua[g]}</small>}<OTen ds={ds} id={`ds-bc-${g}`} name={g} maxLength={60} placeholder="Gõ tên người bạn chọn" /></label>)}
      <button className="rs-send" disabled={dang}>{dang ? "Đang gửi…" : "Bỏ phiếu"}</button>
      {tb && <p className="rs-note" role="status">{tb}</p>}
    </form>
  );
}
