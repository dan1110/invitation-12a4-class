"use client";
import { useEffect, useRef, useState } from "react";

type Tin = { id: string; chu: string; loi?: string; luc: string };
/** Tin nhảy ở góc phải trên: hỏi máy chủ mỗi 10 giây (chỉ khi đang mở tab), mỗi tin hiện 5 giây, tối đa 3 tin cùng lúc */
export function TinNhay() {
  const [hien, setHien] = useState<(Tin & { k: number })[]>([]), sau = useRef(""), dem = useRef(0);
  useEffect(() => {
    let dung = false, t: ReturnType<typeof setTimeout>;
    const day = (ds: Tin[]) => ds.forEach((x, i) => setTimeout(() => {
      const k = ++dem.current; setHien((h) => [...h.slice(-2), { ...x, k }]);
      setTimeout(() => setHien((h) => h.filter((y) => y.k !== k)), x.loi ? 8200 : 5200);
    }, i * 1400));
    const hoi = async () => {
      if (!document.hidden) try {
        const r = await fetch(`/api/tin${sau.current ? `?sau=${encodeURIComponent(sau.current)}` : ""}`, { cache: "no-store" });
        if (r.ok) { const j = (await r.json()) as { ds: Tin[]; bay?: string }; const dau = !sau.current; if (j.ds.length) sau.current = j.ds[j.ds.length - 1].luc; else if (dau && j.bay) sau.current = j.bay; day(j.ds); }
      } catch { /* mạng chập chờn, lần sau hỏi lại */ }
      if (!dung) t = setTimeout(hoi, 10_000);
    };
    t = setTimeout(hoi, 2500);
    return () => { dung = true; clearTimeout(t); };
  }, []);
  return <div className="tin-nhay" aria-live="polite">{hien.map((x) => <p key={x.k} className={x.loi ? "dai" : ""}><b>{x.chu}</b>{x.loi && <q>{x.loi}</q>}</p>)}</div>;
}
