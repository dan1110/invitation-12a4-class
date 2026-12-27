/** MỌI THÔNG TIN SỰ KIỆN NẰM Ở ĐÂY. Sửa một chỗ, cả 4 mẫu đổi theo. */
export const EVENT = {
  name: "10 Năm Thanh Xuân 12A4",
  years: "2017–2027",
  school: "THPT Trần Quý Cáp",
  lunarDate: "Mùng 4 Tết",
  /** Dùng cho đồng hồ đếm ngược. Đổi dateConfirmed = true khi BTC đã chốt. */
  startsAt: "2027-02-09T16:00:00+07:00",
  time: "16:00",
  solarLabel: "Thứ Ba, 09/02/2027",
  dateConfirmed: true,
  venue: "Dốc Lết Beach Garden",
  address: "TDP Ninh Thuỷ 3, P. Đông Ninh Hoà",
  nhac: "16:00 là có mặt, không phải 16:00 mới đi tắm.",
  dress: [
    { name: "Trắng", hex: "#fbf8f1" },
    { name: "Đen", hex: "#1b1414" },
    { name: "Be", hex: "#d9c3a0" },
  ],
};

/** hour: giờ tính liền mạch, 29 = 05:00 sáng hôm sau */
export const TIMELINE = [
  { hour: 16, time: "16:00", title: "Tập trung, check‑in, chụp ảnh", note: "Chụp lúc này đi, tí nữa mặt đỏ hết rồi.", grade: "Đi trễ tự chịu" },
  { hour: 17, time: "17:00", title: "Khai mạc chương trình", note: "Phần duy nhất cần nghiêm túc. Ráng giùm.", grade: "Giữ trật tự" },
  { hour: 17.25, time: "17:15–21:00", title: "Tiệc tối, ăn uống, giao lưu, giải trí", note: "Ăn trước, tám sau. Hoặc vừa ăn vừa tám, ai cản nổi.", grade: "Rất tích cực" },
  { hour: 21.5, time: "21:30", title: "Kết thúc chương trình tại nhà hàng", note: "Kết thúc trên giấy tờ thôi.", grade: "Không ai chịu về" },
  { hour: 22, time: "Sau 21:30–05:00", title: "After Party", note: "Ai nói về sớm là nói xạo.", grade: "Miễn nhận xét" },
];

export const CLOSING = "Đứa nào đến được thì gặp nhau. Đứa nào không đến được thì vẫn là người nhà.";

export type RsvpStatus = "co" | "chua" | "vang";
export const RSVP: Record<RsvpStatus, { label: string; done: string }> = {
  co: { label: "Có mặt", done: "Ghi sổ rồi nha. 16:00 thứ Ba 09/02, Mùng 4 Tết, có mặt. Giờ mà bùng là cả lớp nhớ thêm 10 năm nữa." },
  chua: { label: "Chưa chắc", done: "Ok, cứ từ từ. Ghế vẫn để đó, chốt lúc nào thì quay lại đây báo." },
  vang: { label: "Vắng có phép", done: "Vắng có phép, vẫn có tên. Lời nhắn của bạn sẽ được mang tới bàn tiệc." },
};

export function countdownLine(d: number) {
  if (d < 0) return "Tiệc rồi. Ai chưa coi ảnh thì coi đi.";
  if (d === 0) return "Đừng có nói bận nữa, tới ngày rồi!";
  if (d <= 7) return `Còn ${d} ngày. Ủi đồ đi, đừng để sáng đó mới kiếm.`;
  if (d <= 30) return `Còn ${d} ngày nữa là gặp lại đám bất ổn.`;
  return `Còn ${d} ngày để tập làm người trưởng thành.`;
}

/** PHẦN ĐẶC BIỆT: ba giải theo kế hoạch của BTC. Giải 2 và 3 do khách dự tiệc bình chọn. */
export const GIAI = [
  { ten: "The Early Bird", viet: "Chim dậy sớm", ai: "Người check-in sớm nhất.", chon: "Không cần bình chọn, đồng hồ chấm.", vui: "Ngủ lại nhà hàng từ hôm trước không được cộng điểm." },
  { ten: "The Layout Legend", viet: "Huyền thoại outfit", ai: "Bộ đồ ấn tượng nhất, vẫn trong ba màu trắng, đen, be.", chon: "Khách dự tiệc bình chọn.", vui: "Ấn tượng theo hướng tốt nha." },
  { ten: "The Social Butterfly", viet: "Bướm xã giao", ai: "Người đi giao lưu, nâng ly với nhiều bạn nhất.", chon: "Khách dự tiệc bình chọn.", vui: "Ngồi yên một chỗ cả buổi thì hơi khó." },
];
export const GIAI_NOTE = "Ba giải đều có quà. Đêm tiệc mở bình chọn ngay trên trang này, mỗi người một phiếu.";

/** LỜI CẢM ƠN những người có mặt. Không nhắc tên riêng ai. */
export const CAM_ON = {
  title: "Cảm ơn nha",
  lines: [
    "Cảm ơn những ai năm nào cũng về, Tết bận cỡ nào cũng ráng có mặt.",
    "Cảm ơn những ai năm nay về, cho tròn 10 năm.",
    "Cảm ơn cả những ai ở xa, không về được mà vẫn nhắn một câu hỏi thăm.",
    "Lớp mình còn là lớp, là nhờ mọi người cứ chịu có mặt.",
  ],
};
