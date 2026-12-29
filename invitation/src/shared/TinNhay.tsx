"use client";
import { useEffect, useRef, useState } from "react";

type Tin = { id: string; chu: string; loi?: string; luc: string };
const NGHI = 10_000; // nghỉ giữa hai tin
/** Tin nhảy góc dưới: lần lượt từng tin, mỗi tin hiện 5 giây (có lời nhắn thì 8 giây), nghỉ 10 giây rồi tin kế.
 *  Hết vòng thì quay lại từ đầu. Ai mới gửi thì được chen lên trước. Cứ 20 giây hỏi máy chủ một lần. */
export function TinNhay() {
  const [hien, setHien] = useState<(Tin & { k: number }) | null>(null);
  const ds = useRef<Tin[]>([]), moi = useRef<Tin[]>([]), da = useRef(new Map<string, string>()), vt = useRef(0), dem = useRef(0);
  useEffect(() => {
    let dung = false, tHoi: ReturnType<typeof setTimeout>, tChay: ReturnType<typeof setTimeout>, lanDau = true;
    const hoi = async () => {
      if (!document.hidden) try {
        const r = await fetch("/api/tin", { cache: "no-store" });
        if (r.ok) {
          const list = ((await r.json()) as { ds: Tin[] }).ds;
          if (!lanDau) moi.current.push(...list.filter((t) => da.current.get(t.id) !== t.luc).reverse());
          da.current = new Map(list.map((t) => [t.id, t.luc])); ds.current = list; lanDau = false;
        }
      } catch { /* mạng chập chờn, lần sau hỏi lại */ }
      if (!dung) tHoi = setTimeout(hoi, 20_000);
    };
    const chay = () => {
      if (dung) return;
      const t = moi.current.shift() ?? (ds.current.length ? ds.current[vt.current++ % ds.current.length] : null);
      if (!t || document.hidden) { tChay = setTimeout(chay, 3000); return; }
      const k = ++dem.current, lau = t.loi ? 8200 : 5200; setHien({ ...t, k });
      tChay = setTimeout(() => { setHien(null); tChay = setTimeout(chay, NGHI); }, lau);
    };
    hoi(); tChay = setTimeout(chay, 3500);
    return () => { dung = true; clearTimeout(tHoi); clearTimeout(tChay); };
  }, []);
  return <div className="tin-nhay" aria-live="polite">{hien && <p key={hien.k} className={hien.loi ? "dai" : ""}><b>{hien.chu}</b>{hien.loi && <q>{hien.loi}</q>}</p>}</div>;
}
