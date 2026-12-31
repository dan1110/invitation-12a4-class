import DS from "@/content/kho-anh.json";

/** Ảnh đã khoá nằm ở public/kho/<id>.bin (và <id>.n.bin là ảnh nhỏ). Ai đã nhập mật khẩu BTC thì nhận chìa ANH_KEY để trình duyệt tự mở. */
export type AnhChon = { id: string; duoi: string; kb: number; nho: string };
export type AnhKhac = { id: string; duoi: string; kb: number; nhom: string };
export const KHO = DS as { chon: AnhChon[]; khac: AnhKhac[] };
export const NHOM: Record<string, string> = { "tap-the": "Cả lớp", "di-hoc": "Thời đi học", "su-kien": "Đi chơi, tụ họp", "dam-cuoi": "Đám cưới", vui: "Tấu hài", "ca-nhan": "Cá nhân", "ao-lop": "Áo lớp, giấy tờ", "dia-diem": "Địa điểm", khac: "Khác" };
