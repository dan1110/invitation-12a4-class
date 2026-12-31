"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { zipSync } from "fflate";

type Chon = { id: string; duoi: string; kb: number; nho: string };
type Khac = { id: string; duoi: string; kb: number; nhom: string };
type Mot = { id: string; duoi: string; kb: number; nho?: string };
const PHAN = 100; // mỗi file nén tối đa 100 tấm cho điện thoại khỏi đuối

// ---- mở khoá ảnh ngay trong trình duyệt ----
let chia: CryptoKey | null = null; const daMo = new Map<string, Promise<Blob>>(); let dangChay = 0; const hang: (() => void)[] = [];
const luot = <T,>(f: () => Promise<T>) => new Promise<T>((ok, hong) => { const chay = () => { dangChay++; f().then(ok, hong).finally(() => { dangChay--; hang.shift()?.(); }); }; if (dangChay < 6) chay(); else hang.push(chay); });
function mo(file: string, loai: string) {
  let p = daMo.get(file);
  if (!p) { p = luot(async () => { const r = await fetch(`/kho/${file}.bin`); if (!r.ok) throw new Error("tải hỏng"); const b = new Uint8Array(await r.arrayBuffer()); const d = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12) }, chia!, b.subarray(12)); return new Blob([d], { type: loai }); }); daMo.set(file, p); p.catch(() => daMo.delete(file)); }
  return p;
}
const loaiCua = (d: string) => (d === "png" ? "image/png" : "image/jpeg");
const goc = (a: Mot) => mo(a.id, loaiCua(a.duoi));
const luu = (blob: Blob, ten: string) => { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ten; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); };
const tenFile = (a: Mot) => `12A4-${a.id}.${a.duoi}`;

/** Ô ảnh: ảnh công khai thì hiện thẳng; ảnh khoá thì chỉ mở khi lướt tới */
function O({ a, onXem, coQuyen }: { a: Mot; onXem: () => void; coQuyen: boolean }) {
  const [src, setSrc] = useState(a.nho ?? ""); const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (a.nho) return; const el = ref.current!; let u = "";
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); mo(`${a.id}.n`, "image/jpeg").then((b) => { u = URL.createObjectURL(b); setSrc(u); }).catch(() => {}); }, { rootMargin: "600px" });
    io.observe(el); return () => { io.disconnect(); if (u) URL.revokeObjectURL(u); };
  }, [a]);
  return (
    <li ref={ref}>
      <button onClick={onXem} aria-label={`Xem ảnh ${a.id}`}>{src ? <img src={src} alt="" loading="lazy" /> : <span className="anh-cho" />}</button>
      {coQuyen && <button className="anh-tai1" onClick={() => goc(a).then((b) => luu(b, tenFile(a)))} aria-label="Tải ảnh gốc">↓</button>}
    </li>
  );
}

export function Anh({ chon, dem, coQuyen, sai }: { chon: Chon[]; dem: { id: string; ten: string; n: number }[]; coQuyen: boolean; sai: string }) {
  const [khac, setKhac] = useState<Khac[] | null>(null), [loi, setLoi] = useState(""), [tab, setTab] = useState("chon");
  const [xem, setXem] = useState(-1), [lon, setLon] = useState(""), [goi, setGoi] = useState<null | { p: number; xong: number; n: number }>(null);
  useEffect(() => {
    if (!coQuyen) return;
    fetch("/api/anh/khoa").then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.loi ?? "Không mở được kho ảnh"); chia = await crypto.subtle.importKey("raw", Uint8Array.from(atob(j.k), (c) => c.charCodeAt(0)), "AES-GCM", false, ["decrypt"]); setKhac(j.khac); }).catch((e) => setLoi(e.message));
  }, [coQuyen]);
  const ds: Mot[] = useMemo(() => tab === "chon" ? chon : (khac ?? []).filter((a) => tab === "tat-ca" || a.nhom === tab), [tab, chon, khac]);
  const tongKhac = dem.reduce((s, x) => s + x.n, 0);
  const tabs = [{ id: "chon", ten: "Đã chọn", n: chon.length }, ...(coQuyen ? [{ id: "tat-ca", ten: "Tất cả", n: tongKhac }, ...dem] : [])];

  // xem lớn: hiện ảnh nhỏ trước, ảnh gốc mở xong thì thay vào
  useEffect(() => {
    if (xem < 0 || !ds[xem]) { setLon(""); return; } const a = ds[xem]; let u = "", huy = false;
    if (a.nho) setLon(a.nho); else mo(`${a.id}.n`, "image/jpeg").then((b) => { if (!huy) { u = URL.createObjectURL(b); setLon(u); } });
    if (!a.nho && chia) goc(a).then((b) => { if (huy) return; if (u) URL.revokeObjectURL(u); u = URL.createObjectURL(b); setLon(u); }).catch(() => {});
    return () => { huy = true; if (u) URL.revokeObjectURL(u); };
  }, [xem, ds]);
  useEffect(() => {
    if (xem < 0) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") setXem(-1); if (e.key === "ArrowRight") setXem((i) => (i + 1) % ds.length); if (e.key === "ArrowLeft") setXem((i) => (i - 1 + ds.length) % ds.length); };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f);
  }, [xem, ds.length]);

  const taiPhan = useCallback(async (p: number) => {
    const phan = ds.slice(p * PHAN, (p + 1) * PHAN), files: Record<string, Uint8Array> = {}; let xong = 0; setLoi(""); setGoi({ p, xong: 0, n: phan.length });
    try { await Promise.all(phan.map(async (a) => { files[tenFile(a)] = new Uint8Array(await (await goc(a)).arrayBuffer()); setGoi({ p, xong: ++xong, n: phan.length }); }));
      const ten = tabs.find((t) => t.id === tab)?.ten ?? "anh"; luu(new Blob([zipSync(files, { level: 0 }) as Uint8Array<ArrayBuffer>], { type: "application/zip" }), `12A4 - ${ten}${ds.length > PHAN ? ` - phan ${p + 1}` : ""}.zip`);
    } catch { setLoi("Có ảnh chưa tải được, bấm lại thử nha."); }
    // ảnh gốc đã gói thì bỏ khỏi bộ nhớ cho máy nhẹ
    for (const a of phan) daMo.delete(a.id); setGoi(null);
  }, [ds, tab, tabs]);
  const soPhan = Math.ceil(ds.length / PHAN);

  return (
    <main className="anh">
      <header className="anh-dau">
        <a href="/" className="anh-ve">← Về thiệp</a>
        <h1>Ảnh lớp 12A4</h1>
        {!coQuyen ? (
          <>
            <p>{chon.length} tấm đã chọn ở dưới, ai cũng xem được. Kho còn {tongKhac} tấm nữa của lớp, nhập mật khẩu để xem và tải ảnh gốc.</p>
            <form className="anh-mk" method="post" action="/btc/vao">
              <input type="hidden" name="ve" value="/images" />
              <label>Mật khẩu<input name="mk" type="password" required autoComplete="current-password" /></label>
              <button className="anh-nut">Mở kho ảnh</button>
              {sai && <p role="alert">{sai === "nhieu" ? "Thử sai nhiều quá, đợi 15 phút nha." : "Chưa đúng mật khẩu. Thử lại nha."}</p>}
            </form>
          </>
        ) : <p>Chạm vào ảnh để xem lớn. Nút ↓ trên mỗi ảnh để tải ảnh gốc.</p>}
        {loi && <p role="alert">{loi}</p>}
      </header>
      {tabs.length > 1 && <nav className="anh-tab">{tabs.map((t) => <button key={t.id} className={t.id === tab ? "on" : ""} onClick={() => { setTab(t.id); setXem(-1); }}>{t.ten} <small>{t.n}</small></button>)}</nav>}
      {coQuyen && ds.length > 0 && (
        <div className="anh-goi">{Array.from({ length: soPhan }, (_, p) => { const phan = ds.slice(p * PHAN, (p + 1) * PHAN), mb = Math.max(1, Math.round(phan.reduce((s, a) => s + a.kb, 0) / 1024));
          return <button key={p} className="anh-nut" disabled={!!goi} onClick={() => taiPhan(p)}>{goi?.p === p ? `Đang gói ${goi.xong}/${goi.n}…` : soPhan > 1 ? `Tải phần ${p + 1} (ảnh ${p * PHAN + 1}–${p * PHAN + phan.length}, ${mb}MB)` : `Tải hết ${phan.length} ảnh gốc (${mb}MB)`}</button>; })}</div>
      )}
      {tab !== "chon" && !khac && <p className="anh-dang">Đang mở kho ảnh…</p>}
      <ul className="anh-luoi">{ds.map((a, i) => <O key={a.id} a={a} coQuyen={coQuyen && (!!chia || !!khac)} onXem={() => setXem(i)} />)}</ul>
      {xem >= 0 && ds[xem] && (
        <div className="anh-xem" role="dialog" aria-modal onClick={() => setXem(-1)}>
          {lon ? <img src={lon} alt="" onClick={(e) => e.stopPropagation()} /> : <span className="anh-dang">Đang mở…</span>}
          <div className="anh-xem-thanh" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setXem((xem - 1 + ds.length) % ds.length)} aria-label="Ảnh trước">‹</button>
            <span>{xem + 1}/{ds.length}</span>
            {coQuyen && chia && <button onClick={() => goc(ds[xem]).then((b) => luu(b, tenFile(ds[xem])))}>Tải ảnh gốc</button>}
            <button onClick={() => setXem((xem + 1) % ds.length)} aria-label="Ảnh sau">›</button>
            <button onClick={() => setXem(-1)}>Đóng</button>
          </div>
        </div>
      )}
    </main>
  );
}
