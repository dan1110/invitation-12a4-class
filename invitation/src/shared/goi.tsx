"use client";
/** Gọi API của thiệp; lỗi thì trả câu dễ hiểu */
export async function goi<T>(url: string, body?: object): Promise<T> {
  let r: Response;
  try { r = await fetch(url, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" }); }
  catch { throw new Error("Mạng đang chập chờn, thử lại nha."); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.loi ?? "Có lỗi, thử lại sau nha.");
  return j as T;
}
/** Ô tên có gợi ý từ danh sách lớp: gõ vài chữ là danh sách hiện ra để chọn */
export function OTen({ ds, id, ...p }: { ds: string[]; id: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <><input {...p} list={ds.length ? id : undefined} autoComplete="off" />{ds.length > 0 && <datalist id={id}>{ds.map((t) => <option key={t} value={t} />)}</datalist>}</>;
}
