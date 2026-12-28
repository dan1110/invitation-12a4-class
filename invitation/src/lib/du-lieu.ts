import { kho } from "./kho";

/** Kiểu dữ liệu và các khoá trong kho */
export type TrangThai = "co" | "chua" | "vang";
export type DiemDanh = { ten: string; tt: TrangThai; cung: number; loi: string; luc: string; /** lời nhắn: chờ BTC xem / đã cho hiện / ẩn */ ln?: "cho" | "hien" | "an" };
export type Phieu = { nguoiBau: string; chon: string; luc: string };
export const GIAI_BAU = { layout: "The Layout Legend", social: "The Social Butterfly" } as const;
export type GiaiBau = keyof typeof GIAI_BAU;
export const K = { rsvp: "rsvp", phieu: (g: GiaiBau) => `phieu:${g}`, caidat: "caidat" };

/** Danh sách lớp do BTC nhập ở trang quản lý; rỗng thì khách tự gõ tên */
export async function danhSach() { return (await kho.hget<string[]>(K.caidat, "danhsach")) ?? []; }
export async function moBinhChon() { return (await kho.hget<boolean>(K.caidat, "binhchon")) === true; }

/** TIN NHẢY GÓC MÀN HÌNH: ai điểm danh, lời lưu bút vừa được duyệt, phiếu bầu (không lộ ai bầu ai).
 *  Chỉ có tên và việc làm, không có lời nhắn riêng gửi BTC. Giữ 60 tin mới nhất. */
export type Tin = { id: string; chu: string; loi?: string; luc: string };
export async function baoTin(id: string, chu: string, loi?: string) {
  await kho.hset("tin", id, { id, chu, ...(loi ? { loi } : {}), luc: new Date().toISOString() } satisfies Tin);
  const all = Object.values(await kho.hall<Tin>("tin")).sort((a, b) => b.luc.localeCompare(a.luc));
  for (const t of all.slice(60)) await kho.hdel("tin", t.id);
}

/** Lời nhắn hiện ngay hay chờ BTC bấm cho hiện. Mặc định chờ. */
export async function hienNgay() { return (await kho.hget<boolean>(K.caidat, "hienngay")) === true; }
export const chuTin = (d: DiemDanh) => ({ co: `${d.ten} vừa điểm danh: CÓ MẶT!`, chua: `${d.ten} vừa ghé, còn đang tính lịch`, vang: `${d.ten} báo vắng có phép, vẫn là người nhà` })[d.tt];
