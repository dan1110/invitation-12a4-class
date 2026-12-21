/** LỜI THOẠI HAI MC. who 1 = người dẫn, who 2 = kẻ phá game.
 *  Có file ghi âm thì thêm audio: "/audio/ten-file.mp3" vào đúng câu đó. */
export type Mood = "thuong" | "cuoi" | "quau" | "soc" | "batluc";
export type Line = { who: 1 | 2; text: string; mood?: Mood; audio?: string };
export type Tone = "nhe" | "nhay" | "chaotic" | "cakhia";
export type Spot = "mo" | "canhbao" | "sukien" | "timeline" | "hoso" | "demnguoc" | "ket";

/** Có ảnh chibi thật thì điền image, ví dụ "/mc/mc1.png". Bỏ trống = dùng hình vẽ tạm. */
export const MCS = { 1: { name: "MC 1", image: "" }, 2: { name: "MC 2", image: "" } };

export const TONES: Record<Tone, string> = { nhe: "Hài nhẹ", nhay: "Hài nhây", chaotic: "Chaotic", cakhia: "Cà khịa" };
export const SPOTS: Record<Spot, string> = { mo: "Mở đầu", canhbao: "Cảnh báo", sukien: "Giới thiệu sự kiện", timeline: "Timeline", hoso: "Hồ sơ mật", demnguoc: "Đếm ngược", ket: "Kết thúc" };

const a = (text: string, mood?: Mood): Line => ({ who: 1, text, mood });
const b = (text: string, mood?: Mood): Line => ({ who: 2, text, mood });

export const SCRIPTS: Record<Spot, Record<Tone, Line[]>> = {
  mo: {
    nhe: [a("Xin chào, mời cả lớp ổn định chỗ ngồi."), b("Mười năm rồi chưa ổn định được, giờ ổn sao kịp.", "cuoi")],
    nhay: [a("Xin kính chào quý vị đến với 10 năm thanh xuân 12A4."), b("Quý vị nào? Toàn người quen không à.", "cuoi"), a("Thì cũng phải chào cho đàng hoàng.", "batluc"), b("Rồi. Chào đàng hoàng. Xong. Vô ăn chưa?")],
    chaotic: [a("Xin kính chào toàn thể…"), b("ALO ALO, MIC CÓ KÊU KHÔNG DẠ?", "soc"), a("Mic đang mở đó.", "quau"), b("Đù. Vậy nãy giờ tao nói gì cả lớp nghe hết hả?", "soc")],
    cakhia: [a("Chào mừng những gương mặt ưu tú của 12A4."), b("Ưu tú chỗ nào chỉ coi?", "cuoi"), a("Kịch bản ghi vậy thì tao đọc vậy.", "batluc"), b("Mấy con lờ trong này nghe khen là tin liền đó, đừng có đọc bậy.", "cuoi")],
  },
  canhbao: {
    nhe: [a("Lưu ý: nội dung phía sau có thể gây nhớ trường."), b("Tác dụng phụ là cười một mình ngoài đường nha.", "cuoi")],
    nhay: [a("Đề nghị đọc kỹ cảnh báo trước khi vào."), b("Hồi đi học đề thi còn không đọc kỹ, mày mong gì?", "cuoi"), a("…Ừ ha.", "batluc")],
    chaotic: [b("ĐỪNG BẤM!", "soc"), a("Sao không cho người ta bấm?", "quau"), b("Tao nói đừng bấm thì tụi nó mới bấm. Mày học chung mười năm chưa hiểu hả?", "cuoi")],
    cakhia: [a("Ban tổ chức không chịu trách nhiệm về an toàn cảm xúc."), b("Ban tổ chức có chịu trách nhiệm cái gì đâu.", "cuoi"), a("Ê, tao với mày là ban tổ chức đó.", "soc"), b("Ủa. Rồi xong.", "soc")],
  },
  sukien: {
    nhe: [a("16:00 Mùng 4 Tết, tại Dốc Lết Beach Garden. Trang phục trắng, đen, be."), b("Ba màu thôi, chọn một cái đi, đừng hỏi thêm.", "cuoi")],
    nhay: [a("Dress code: trắng, đen, be."), b("Mặc be be có được không?", "cuoi"), a("Be là màu. Không phải tiếng con dê.", "quau"), b("Beee.", "cuoi")],
    chaotic: [a("Địa điểm: Dốc Lết Beach Garden."), b("Dốc rồi còn lết nữa, ai mà lên nổi.", "soc"), a("Tên địa danh người ta!", "quau"), b("Thì tao lết tới. Mùng 4 chân còn say.", "cuoi")],
    cakhia: [a("Mời các bạn đến chung vui."), b("Không đến cũng vui, đỡ phần ăn.", "cuoi"), a("Ủa alo? Nói gì vậy?", "quau"), b("Giỡn. Không tới được thì nhắn một câu, tụi này đọc to giữa bàn cho nghe.")],
  },
  timeline: {
    nhe: [a("Chương trình bắt đầu lúc 16 giờ."), b("Giờ Việt Nam nha, không phải giờ dây thun.", "cuoi")],
    nhay: [a("16 giờ có mặt để check-in."), b("16 giờ tao mới đi tắm.", "cuoi"), a("Mày là MC mà?!", "soc"), b("Thì tắm xong tao dẫn.")],
    chaotic: [a("21 giờ 30 kết thúc chương trình."), b("KẾT THÚC CÁI GÌ? NGỒI XUỐNG!", "quau"), a("Kết thúc ở nhà hàng thôi, còn after party tới 5 giờ sáng.", "batluc"), b("À. Vậy đứng lên. Đi!", "cuoi")],
    cakhia: [a("Lịch trình được BTC tính từng phút."), b("Tính xong rồi trễ từng tiếng.", "cuoi"), a("Bớt lại giùm.", "quau")],
  },
  hoso: {
    nhe: [a("Khu vực này chỉ có hồ sơ đã được duyệt."), b("Cái chưa duyệt mới hay đó, mà tao không dám nói.", "cuoi")],
    nhay: [a("Hồ sơ mật. Không phận sự miễn vào."), b("Phận sự là gì? Tao có không?", "cuoi"), a("Không.", "quau"), b("Vô luôn rồi nè.", "cuoi")],
    chaotic: [b("Tao mở khóa rồi nha!", "cuoi"), a("Ai cho phép?!", "soc"), b("Mật khẩu là 12A4 chứ gì. Có mật miếng nào đâu.", "cuoi")],
    cakhia: [a("Tư liệu trong này đều có thật."), b("Cho nên mới sợ đó má.", "soc"), a("Yên tâm, ai không thích thì báo BTC gỡ liền.")],
  },
  demnguoc: {
    nhe: [a("Thời gian không còn nhiều."), b("Ủi đồ đi là vừa.", "cuoi")],
    nhay: [b("Tới giờ chưa?"), a("Chưa."), b("Giờ tới chưa?", "cuoi"), a("CHƯA!", "quau")],
    chaotic: [b("Trời ơi số nó chạy kìa!", "soc"), a("Đồng hồ đếm ngược thì nó phải chạy.", "batluc"), b("Chạy vậy sao tao đuổi kịp?!", "soc")],
    cakhia: [a("Còn nhiều ngày để chuẩn bị."), b("Mười năm còn chưa chuẩn bị xong, thêm mấy ngày nhằm nhò gì.", "cuoi")],
  },
  ket: {
    nhe: [a("Cảm ơn vì đã xem tới đây."), b("Thiệt đó. Cảm ơn nha.")],
    nhay: [a("Chương trình đến đây là hết."), b("Khoan, tao chưa nói câu nào cảm động."), a("Vậy nói đi."), b("…Nhớ tụi bây. Xong. Tắt mic đi quê quá.", "cuoi")],
    chaotic: [b("Khoan tắt! Còn đứa nào chưa xem hết không?", "soc"), a("Để cửa đó, ai tới lúc nào cũng được."), b("Ừ. Ghế cũng để đó luôn.")],
    cakhia: [b("Mười năm mà tụi mình không lớn được miếng nào.", "cuoi"), a("Có chứ. Lớn bụng."), b("Ê! Câu đó của tao mà!", "soc"), a("Mười năm rồi, cho tao một câu đi.", "cuoi")],
  },
};

export const EGGS: Record<string, { hint: string; lines: Line[] }> = {
  logo: { hint: "Bấm chữ 12A4 năm lần", lines: [b("Rảnh dữ vậy má?", "cuoi"), a("Kệ người ta đi.", "batluc")] },
  thoat: { hint: "Tìm cách đi về", lines: [b("Ủa mới vô đã đòi về?", "soc"), a("Cửa khóa rồi. Ngồi xuống đi.", "cuoi")] },
  ngu: { hint: "Không làm gì hết", lines: [b("Ngủ quên trên website rồi hả?", "cuoi"), a("Nói nhỏ thôi, để người ta ngủ.")] },
  nham: { hint: "Bấm nhầm thứ không nên bấm", lines: [b("Sai rồi, làm lại đi cha nội!", "quau"), a("Có đúng sai gì đâu, nó bịa đó.", "batluc")] },
  bimat: { hint: "Có một cánh phượng nằm lạc chỗ", lines: [a("Ủa, sao có cánh phượng rớt ở đây?", "soc"), b("Tao ép vô tập từ lớp 12, giờ mới rớt ra."), a("…Tự nhiên hết muốn la mày.")] },
  khuya: { hint: "Vào lúc nửa đêm", lines: [b("Giờ này chưa ngủ? Nhớ ai?", "cuoi"), a("Khuya rồi, ngủ đi. Mai coi tiếp, web còn đó.")] },
  quaylai: { hint: "Bỏ đi rồi quay lại", lines: [b("Biết ngay là quay lại mà.", "cuoi"), a("Chào mừng trở về.")] },
  go: { hint: "Gõ tên lớp mình (máy tính), hoặc giữ chữ 12A4 thật lâu", lines: [a("Mật khẩu chính xác."), b("Mật khẩu ai cũng biết mà bày đặt.", "cuoi")] },
  dongho: { hint: "Chọc vào đồng hồ ba lần", lines: [b("Chọc nó cũng không chạy nhanh hơn đâu.", "cuoi"), a("Tao thử rồi.", "batluc")] },
  tay: { hint: "Lướt như chạy deadline", lines: [b("Từ từ thôi, lướt gì như bị chủ nợ rượt.", "soc"), a("Có đoạn hay đó, kéo lên lại đi.")] },
};

export const FORTUNES = [
  "Bạn sẽ gặp lại một người từng mượn tiền nhưng chưa trả.",
  "Năm nay vận may đến, nhưng tiền thì chưa chắc.",
  "Có người đang nhớ bạn. Có thể là chủ nợ.",
  "Sẽ có người nói năm nay bạn khác năm ngoái. Đừng vội mừng.",
  "Bạn sẽ nói “về sớm” ba lần và không về lần nào.",
  "Số bạn đêm đó phải cầm máy chụp cho cả lớp.",
  "Bạn sẽ kể lại đúng câu chuyện năm ngoái đã kể. Cả lớp vẫn cười.",
  "Bạn sẽ hát một bài không ai yêu cầu.",
  "Hôm đó bạn sẽ mặc trùng đồ với ít nhất chín người. Dress code mà.",
  "Quý nhân của bạn là đứa ngồi gần thùng đá.",
  "Bạn sẽ cười tới mức phải ra ngoài đứng thở.",
  "Vũ trụ khuyên bạn sạc pin điện thoại trước khi đi.",
];

/** Chỉ hỏi về thông tin buổi tiệc đã xác nhận. Câu hỏi về kỷ niệm lớp chờ BTC cung cấp. */
export const QUIZ = [
  { q: "Tiệc diễn ra ở đâu?", options: ["Sân trường", "Dốc Lết Beach Garden", "Nhà MC 2"], answer: 1 },
  { q: "Màu nào KHÔNG có trong dress code?", options: ["Be", "Trắng", "Xanh lá mạ"], answer: 2 },
  { q: "Mấy giờ check-in?", options: ["16:00", "Lúc nào rảnh", "21:30"], answer: 0 },
  { q: "Không tới được thì sao?", options: ["Bị gạch tên", "Vẫn là người nhà"], answer: 1 },
];
