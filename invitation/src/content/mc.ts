/** LỜI THOẠI HAI MC. who 1 = người dẫn, who 2 = kẻ phá game.
 *  Có file ghi âm thì thêm audio: "/audio/ten-file.mp3" vào đúng câu đó. */
export type Mood = "thuong" | "cuoi" | "quau" | "soc" | "batluc";
export type Line = { who: 1 | 2; text: string; mood?: Mood; audio?: string };
export type Tone = "nhe" | "nhay" | "chaotic" | "cakhia";
export type Spot = "goi" | "giai" | "camon" | "mo" | "canhbao" | "sukien" | "timeline" | "hoso" | "demnguoc" | "ket";

/** Có ảnh chibi thật thì điền image, ví dụ "/mc/mc1.png". Bỏ trống = dùng hình vẽ tạm. */
export const MCS = { 1: { name: "MC 1", image: "" }, 2: { name: "MC 2", image: "" } };

export const TONES: Record<Tone, string> = { nhe: "Hài nhẹ", nhay: "Hài nhây", chaotic: "Chaotic", cakhia: "Cà khịa" };
export const SPOTS: Record<Spot, string> = { goi: "Cuộc gọi (mẫu C)", giai: "Trao giải", camon: "Cảm ơn", mo: "Mở đầu", canhbao: "Cảnh báo", sukien: "Giới thiệu sự kiện", timeline: "Timeline", hoso: "Hồ sơ mật", demnguoc: "Đếm ngược", ket: "Kết thúc" };

const a = (text: string, mood?: Mood): Line => ({ who: 1, text, mood });
const b = (text: string, mood?: Mood): Line => ({ who: 2, text, mood });

export const SCRIPTS: Record<Spot, Record<Tone, Line[]>> = {
  goi: {
    nhe: [a("Alo, ban tổ chức 12A4 đây. Bạn nghe rõ không?"), b("Nghe rõ thì ừ một tiếng. Tụi này không nghe được đâu, nhưng cứ ừ đi.", "cuoi"), a("16:00 Mùng 4 Tết họp lớp, nhớ có mặt nha."), b("Năm nay tròn 10 năm đó. Bận gì thì dời qua Mùng 5."), a("Cửa lớp mở sẵn rồi. Cúp máy rồi vô đi.", "cuoi")],
    nhay: [a("Alo, cho hỏi có phải người nhà 12A4 không?"), b("Hỏi chi nữa, số này tao bấm mà. Ê, Mùng 4 Tết rảnh không?", "cuoi"), a("Từ từ, phải mời đàng hoàng. 16:00, Mùng 4 Tết, thân mời người thương…", "batluc"), b("Rảnh đúng không? Rồi, tao ghi là rảnh nha.", "cuoi"), a("Người ta đã trả lời câu nào đâu!", "soc"), b("Im lặng là đồng ý. Vô lớp đi, cửa mở sẵn đó!", "cuoi")],
    chaotic: [b("ALO! NGHE KHÔNG? TAO NÈ!", "soc"), a("Nói nhỏ thôi. Điện thoại chứ có phải loa phường đâu.", "quau"), b("Chúc mừng bạn đã trúng một suất họp lớp!", "cuoi"), a("Nói vậy người ta tưởng lừa đảo, cúp máy bây giờ.", "soc"), b("Không cần đọc mã OTP. Chỉ cần 16:00 Mùng 4 Tết vác mặt tới!", "cuoi"), a("…Ừ thì đúng là vậy. Vô lớp đi.", "batluc")],
    cakhia: [b("Alo, chịu bắt máy rồi hả?", "cuoi"), a("Lịch sự coi, đang mời người ta mà.", "quau"), b("Dạ thân mời người thương. 16:00 Mùng 4 Tết. Đừng lấy cớ đi chúc Tết nha, tới Mùng 4 là chúc xong hết rồi."), a("Ngọt được đúng câu đầu.", "batluc"), b("Có mặt ở tiệc nha, không phải có mặt trong nhà tắm.", "cuoi"), a("Thôi vô lớp đi, để nó nói nữa là khỏi mời ai.", "batluc")],
  },
  giai: {
    nhe: [a("Năm nay có ba giải, có quà đàng hoàng."), b("Tới sớm, mặc đẹp, đi chúc nhiều. Làm được cái nào thì làm.", "cuoi")],
    nhay: [a("Giải thứ nhất: người check-in sớm nhất."), b("Vậy tao ngủ lại nhà hàng từ hôm trước.", "cuoi"), a("Tính từ giờ check-in thôi nha.", "quau"), b("…Rút lại ý kiến.", "batluc")],
    chaotic: [b("QUÀ! CÓ QUÀ HẢ?", "soc"), a("Có, nhưng phải thắng giải.", "quau"), b("Vậy tao bầu cho tao.", "cuoi"), a("Mỗi người một phiếu, tự bầu cho mình là phí phiếu.", "batluc")],
    cakhia: [a("Layout Legend là giải cho outfit ấn tượng nhất."), b("Ấn tượng tốt hay ấn tượng xấu?", "cuoi"), a("Tốt!", "quau"), b("Vậy là loại bớt nửa lớp rồi.", "cuoi")],
  },
  camon: {
    nhe: [a("Cảm ơn mọi người năm nào cũng về."), b("Có mặt là quý rồi. Quà thì để BTC lo.", "cuoi")],
    nhay: [a("Tới phần cảm ơn, tao nói nghiêm túc nha."), b("Mày mà nghiêm túc được hả?", "cuoi"), a("Cảm ơn mọi người. Năm nào cũng về, nên lớp mới còn là lớp."), b("…Ê, câu này được.", "soc")],
    chaotic: [b("CẢM ƠN! CẢM ƠN! CẢM ƠN!", "soc"), a("Cảm ơn ai vậy?", "batluc"), b("Ai có mặt thì cảm ơn đã tới, ai vắng thì cảm ơn đã nhắn!", "cuoi")],
    cakhia: [a("Cảm ơn các bạn đã có mặt."), b("Nhất là mấy bạn hứa ghé chút xíu rồi ngồi tới sáng.", "cuoi"), a("Vậy mới gọi là có mặt thiệt.", "cuoi")],
  },
  mo: {
    nhe: [a("Chào cả nhà 12A4. Năm nay lớp mình tròn 10 năm rồi."), b("Mọi năm gặp là vui. Năm nay vui có lý do chính đáng.", "cuoi")],
    nhay: [a("Kính thưa quý vị đại biểu, kính thưa…"), b("Đại biểu nào? Toàn đứa quen mặt không à.", "cuoi"), a("Để tao đọc hết coi. Tao tập ba ngày rồi đó.", "quau"), b("Đọc câu cuối thôi: 16:00 Mùng 4 Tết, về họp lớp!", "cuoi")],
    chaotic: [b("Alo alo, một hai ba bốn!", "soc"), a("Thử tiếng xong chưa? Để tao còn mời.", "quau"), b("Mời gì nữa. 16:00 MÙNG 4 TẾT, VỀ HỌP LỚP NHA!", "cuoi"), a("…Ừ, nội dung cũng chỉ có vậy.", "batluc")],
    cakhia: [a("Chào những gương mặt 12A4 sau 10 năm vẫn rạng rỡ."), b("Rạng rỡ là nhờ app chỉnh hình.", "cuoi"), a("Ê, bữa đó gặp ngoài đời nha.", "soc"), b("Thì vậy tao mới lo giùm đó.", "cuoi")],
  },
  canhbao: {
    nhe: [a("Nhắc nhẹ: xem xong có thể tự nhiên nhớ lớp."), b("Ai đang ngồi họp thì ráng nín cười nha.", "cuoi")],
    nhay: [a("Mời bạn đọc kỹ cảnh báo trước khi vào."), b("Bấm đồng ý luôn chứ ai mà đọc.", "cuoi"), a("Đâu phải ai cũng như mày.", "quau"), b("Vậy đố bạn dòng đầu ghi gì? Đó, thấy chưa.", "cuoi")],
    chaotic: [b("ĐỪNG BẤM NÚT ĐÓ!", "soc"), a("Nút đó là nút vào mà?!", "soc"), b("Thì nói vậy cho người ta tò mò. Rồi, bấm đi.", "cuoi")],
    cakhia: [a("Ban tổ chức không chịu trách nhiệm nếu bạn gặp lại hình cũ của mình."), b("Hình đâu có xấu. Tại hồi đó tụi mình gan quá thôi.", "cuoi"), a("Câu đó mà cũng gọi là an ủi hả?", "batluc")],
  },
  sukien: {
    nhe: [a("16:00 Mùng 4 Tết, Dốc Lết Beach Garden. Mặc trắng, đen hoặc be nha."), b("Có ba màu thôi, mở tủ ra là có. Khỏi lấy cớ đi mua đồ.", "cuoi")],
    nhay: [a("Trang phục: trắng, đen, be."), b("Áo trắng dính nước mắm thì tính là trắng hay be?"), a("Tính là đi thay áo.", "quau"), b("Vậy tao mặc đen cho chắc.", "cuoi")],
    chaotic: [a("Địa điểm: Dốc Lết Beach Garden."), b("Có chữ beach hả? Vậy tao mặc quần bơi!", "cuoi"), a("Trắng, đen, be!", "quau"), b("Thì quần bơi màu be!", "cuoi"), a("Màu đó đứng xa nhìn ghê lắm. Đổi giùm.", "soc")],
    cakhia: [a("Nhớ mặc trắng, đen hoặc be cho lên hình đẹp."), b("Áo thì lo được, còn cái mặt thì tự lo nha.", "cuoi"), a("Lớp mình ai cũng đẹp hết.", "quau"), b("Nó nói đó nha. Có gì bắt đền nó.", "cuoi")],
  },
  timeline: {
    nhe: [a("16:00 có mặt, 17:00 khai mạc. Tới sớm thì còn chụp hình."), b("Tới trễ thì đứng cuối hàng, lên hình có mỗi cái trán.", "cuoi")],
    nhay: [a("16:00 là phải có mặt tại chỗ nha."), b("Tại chỗ nào? Chỗ tao đang nằm hả?", "cuoi"), a("DỐC LẾT!", "quau"), b("Rồi rồi. Đặt báo thức liền. Năm cái.", "soc")],
    chaotic: [a("Nhắc lại lần nữa: 16:00 là phải có mặt."), b("16:00 LÀ CÓ MẶT, KHÔNG PHẢI 16:00 MỚI ĐI TẮM!", "soc"), a("Ủa, sao mày la luôn câu của tao?", "quau"), b("Tại tao biết tụi nó. Nói nhỏ không ai nghe đâu.", "cuoi")],
    cakhia: [a("16:00 nha cả lớp. Nhắc trước cho khỏi quên."), b("Ai nhắn “tới liền” thì phải đang ở ngoài đường, đừng nhắn từ trong mền.", "cuoi"), a("Lần này tao gọi video kiểm tra.", "quau")],
  },
  hoso: {
    nhe: [a("Trong này chỉ có hình đã được duyệt."), b("Hình chưa duyệt tao cất kỹ rồi, cứ yên tâm ăn Tết.", "cuoi")],
    nhay: [a("Hồ sơ mật. Không phận sự miễn vào."), b("Tao có phận sự nè: coi hình dìm.", "cuoi"), a("Cái đó không phải phận sự.", "quau"), b("Vậy tao coi với tư cách cá nhân.", "cuoi")],
    chaotic: [b("Tao mở khoá được rồi nha!", "cuoi"), a("Sao mày biết mật khẩu?!", "soc"), b("12A4."), a("…Đứa nào đặt mật khẩu dễ vậy trời.", "quau"), b("Mày đặt đó.", "cuoi")],
    cakhia: [a("Hình trong này là hình thật hết."), b("Không ghép, nên mới đau.", "cuoi"), a("Ai thấy hình mình không ổn thì nhắn BTC gỡ liền nha.")],
  },
  demnguoc: {
    nhe: [a("Đồng hồ đang đếm tới 16:00 Mùng 4 Tết."), b("Nó đếm việc nó, mình lo kiếm đồ việc mình.", "cuoi")],
    nhay: [b("Còn lâu không?"), a("Nhìn đồng hồ kìa."), b("Thấy rồi, tao hỏi cho có chuyện nói thôi.", "cuoi"), a("Vậy đi ủi đồ đi, có chuyện làm luôn.", "batluc")],
    chaotic: [b("Ê, số nó tụt kìa! Đứa nào làm gì vậy?!", "soc"), a("Đếm ngược thì nó phải tụt.", "batluc"), b("Rồi tụt về 0 thì sao?", "soc"), a("Thì lúc đó mày phải có mặt rồi.", "quau")],
    cakhia: [a("Vẫn còn thời gian chuẩn bị nha."), b("Nói vậy xong là sát giờ mới đi kiếm áo cho coi.", "cuoi"), a("Vậy đứng dậy kiếm liền đi.", "quau")],
  },
  ket: {
    nhe: [a("Hết rồi đó. Cảm ơn bạn đã xem tới đây."), b("Chuyện còn lại để dành, Mùng 4 gặp rồi nói.", "cuoi")],
    nhay: [a("Lời mời tới đây là hết."), b("Khoan, để tao nói một câu tình cảm."), a("Nói đi, cả lớp đang nghe nè."), b("…Thôi, để Mùng 4. Giờ nói ra quê lắm.", "cuoi")],
    chaotic: [b("KHOAN, ĐỪNG TẮT! QUÊN DẶN!", "soc"), a("Dặn gì nữa?"), b("16:00! MÙNG 4! DỐC LẾT!", "quau"), a("Dặn mấy lần rồi đó.", "batluc"), b("Vậy mà lát nữa cũng có đứa hỏi lại cho coi.", "cuoi")],
    cakhia: [a("10 năm rồi, lớp mình ai cũng trưởng thành."), b("Trưởng thành được lúc chào hỏi thôi. Ngồi xuống năm phút là y như cũ.", "cuoi"), a("Ừ. Y như cũ mới vui.", "cuoi")],
  },
};

export const EGGS: Record<string, { hint: string; lines: Line[] }> = {
  logo: { hint: "Bấm chữ 12A4 năm lần", lines: [b("Rảnh dữ vậy má?", "cuoi"), a("Kệ người ta đi.", "batluc")] },
  thoat: { hint: "Tìm cách đi về", lines: [b("Ủa mới vô đã đòi về?", "soc"), a("Cửa khóa rồi. Ngồi xuống đi.", "cuoi")] },
  khongnghe: { hint: "Giả bộ không nghe điện thoại", lines: [b("Thấy rồi nha. Đang cầm điện thoại mà giả bộ!", "cuoi"), a("Nó reo hoài đó, nhấc máy đi cho đỡ ồn.", "batluc")] },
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

/** Bắt MC 2 trốn học: bắt đủ 3 lần */
export const BAT_MC: Line[] = [b("Rồi rồi, bị bắt rồi. Đừng méc thầy nha.", "soc"), a("Về chỗ đứng đi, còn dẫn chương trình.", "quau")];

/** Bốc lì xì: lộc vui, không phải tiền */
export const LIXI = [
  "Lộc ăn: Mùng 4 ăn bao nhiêu cũng tính là ăn Tết.",
  "Lộc chụp hình: tấm nào bạn cũng mở mắt.",
  "Lộc kể chuyện: kể lần thứ năm vẫn có người cười.",
  "Lộc dress code: mặc be mà không ai hỏi mặc đồ ngủ hả.",
  "Lộc đúng giờ: 16:00 có mặt, cả lớp nhìn bằng ánh mắt khác.",
  "Lộc giọng: cầm mic hát mà không ai giành.",
  "Lộc tiền: chưa thấy đâu, nhưng bao này đỏ lắm rồi.",
  "Lộc ngủ: After Party tới 5 giờ, Mùng 5 ngủ bù không ai la.",
  "Lộc trẻ: ai gặp cũng nói “nhìn y chang năm ngoái”.",
  "Lộc khen: tối đó có người khen áo đẹp. Áo thôi nha.",
];

/** Chỉ hỏi về thông tin buổi tiệc đã xác nhận. Câu hỏi về kỷ niệm lớp chờ BTC cung cấp. */
export const QUIZ = [
  { q: "Tiệc diễn ra ở đâu?", options: ["Sân trường", "Dốc Lết Beach Garden", "Nhà MC 2"], answer: 1 },
  { q: "Màu nào KHÔNG có trong dress code?", options: ["Be", "Trắng", "Xanh lá mạ"], answer: 2 },
  { q: "Mấy giờ check-in?", options: ["16:00", "Lúc nào rảnh", "21:30"], answer: 0 },
  { q: "Không tới được thì sao?", options: ["Bị gạch tên", "Vẫn là người nhà"], answer: 1 },
];

/** Kiểm tra miệng (mẫu C): cũng chỉ hỏi thông tin đã xác nhận */
export const KIEM_TRA = [...QUIZ,
  { q: "Mùng 4 Tết năm 2027 là thứ mấy?", options: ["Thứ Ba", "Chủ Nhật", "Thứ Sáu"], answer: 0 },
  { q: "After Party kéo tới mấy giờ?", options: ["22:00", "05:00 sáng", "Tới khi MC 2 ngủ gật"], answer: 1 },
];
