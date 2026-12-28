/** Ảnh thật do scripts/dua-vao-web.mjs xuất ra, chỉ từ các tấm đã bấm "Dùng" ở trang duyệt.
 *  Bỏ src hoặc approved thì ảnh tự quay về hình vẽ SVG tạm. */
export type Photo = { id: string; caption: string; scene: number; src?: string; approved?: boolean };
export const PHOTOS: Photo[] = [
  // Mẫu D: 3 tấm đầu đứng hàng sau, bị che nửa dưới; 2 tấm cuối đứng hàng trước, thấy trọn.
  { id: "p3", caption: "WE ARE FAM. 12A4.", scene: 2, src: "/media/anh/p3.jpg", approved: true },
  { id: "p8", caption: "Chụp nghiêm túc, bản số 1", scene: 7, src: "/media/anh/p8.jpg", approved: true },
  { id: "p7", caption: "Lại ngồi chung một bàn", scene: 5, src: "/media/anh/p7.jpg", approved: true },
  { id: "p4", caption: "Áo trắng, quần bông", scene: 1, src: "/media/anh/p4.jpg", approved: true },
  { id: "p5", caption: "Tối đó, trên cầu", scene: 3, src: "/media/anh/p5.jpg", approved: true },
  { id: "p6", caption: "Chụm tay lại coi", scene: 4, src: "/media/anh/p6.jpg", approved: true },
  { id: "p1", caption: "Sân trường, mùa phượng", scene: 0, src: "/media/anh/p1.jpg", approved: true },
  { id: "p2", caption: "Phòng học A4", scene: 6, src: "/media/anh/p2.jpg", approved: true },
];

const palm = (x: number, y: number, s: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-4 0Q6-60-2-120L6-120Q16-58 8 0Z"/><path d="M2-120Q-40-150-70-112Q-34-132 2-116Q-44-116-52-72Q-28-108 4-114Q40-106 50-66Q48-112 6-118Q44-134 74-104Q48-150 2-120Q4-150-18-164Q12-156 6-118Z"/></g>`;
const backs = (n: number, y: number, s: number, c: string, off = 0) =>
  Array.from({ length: n }, (_, i) => {
    const x = off + i * (400 / (n - 1)), h = (i * 37) % 5;
    return `<g transform="translate(${x} ${y - h * 3}) scale(${s})" fill="${c}"><circle cy="-58" r="17"/><path d="M-30 60Q-32-34-8-38H8Q32-34 30 60Z"/>${i % 3 === 1 ? '<path d="M-17-60Q-22-20-10-14H10Q22-20 17-60Z"/>' : ""}</g>`;
  }).join("");

const SCENES = [
  `<rect width="400" height="300" fill="#e9b98c"/><circle cx="296" cy="92" r="46" fill="#f8e6c4"/><path d="M0 180Q90 120 190 170T400 150V300H0Z" fill="#c98263"/><path d="M60 120H340V240H60Z" fill="#f1dcb8"/><path d="M48 104H352V124H48Z" fill="#8d2430"/><g fill="#7a4a3c">${[80, 125, 235, 280].map((x) => `<path d="M${x} 142h28v38h-28zM${x} 192h28v38h-28z"/>`).join("")}</g><path d="M178 160h46v80h-46z" fill="#5a1720"/><path d="M0 236H400V300H0Z" fill="#a9523f"/><path d="M90 170h16v110H90zM296 170h16v110h-16z" fill="#6d1a26"/><path d="M80 150H322V176H80Z" fill="#6d1a26"/><path d="M96 158H306V168H96Z" fill="#f1dcb8"/><path d="M0 60Q60 40 90 90Q60 80 40 110Q20 90 0 120Z" fill="#c2342f"/>`,
  `<rect width="400" height="300" fill="#f0c79a"/><circle cx="200" cy="140" r="58" fill="#fbecce"/><path d="M0 146Q70 108 150 146H400V190H0Z" fill="#a8574a"/><path d="M0 150H400V236H0Z" fill="#8d2f38"/><path d="M150 160h100M130 176h140M165 192h80M120 208h170" stroke="#f3d7ad" stroke-width="5" stroke-linecap="round"/><path d="M0 232Q120 212 220 234T400 226V300H0Z" fill="#ecd2a4"/>${palm(56, 280, 1.35, "#3b1219")}${palm(352, 268, 1, "#5a1720")}`,
  `<rect width="400" height="300" fill="#eed6ad"/><path d="M0 200H400V300H0Z" fill="#b2694f"/><path d="M70 40H330V152H70Z" fill="#7a4a3c"/><path d="M80 50H320V142H80Z" fill="#2c3230"/><path d="M104 78h120M104 98h160M104 118h70" stroke="#efe6d2" stroke-width="5" stroke-linecap="round" opacity=".8"/>${[20, 150, 280].map((x) => `<path d="M${x} 196h104l10 18H${x - 10}z" fill="#8d2430"/><path d="M${x - 4} 214h8v60h-8zM${x + 100} 214h8v60h-8z" fill="#4a1620"/>`).join("")}${[-40, 100, 240].map((x) => `<path d="M${x} 250h140l14 22H${x - 14}z" fill="#6d1a26"/>`).join("")}`,
  `<rect width="400" height="300" fill="#dfa77e"/><path d="M0 0H400V70L0 100Z" fill="#7d2530"/><path d="M0 220H400V300H0Z" fill="#c67f5e"/>${[0, 1, 2, 3].map((i) => `<g transform="translate(${50 + i * 86} 206)" fill="none" stroke="${i % 2 ? "#8d2430" : "#32141a"}" stroke-width="6" stroke-linecap="round"><circle r="34"/><circle cx="86" r="34"/><path d="M0 0L26-44H68L42 0H0M42 0L22-56M12-56H32M68-44L86 0M68-44L64-66L80-70"/></g>`).join("")}`,
  `<rect width="400" height="300" fill="#f3dfbb"/><path d="M-10 40Q140 70 230 150T420 230" stroke="#4a2420" stroke-width="12" fill="none"/><path d="M120 78Q190 60 240 20M230 150Q220 210 160 250" stroke="#4a2420" stroke-width="7" fill="none"/>${[[70, 60], [130, 92], [180, 60], [236, 30], [236, 146], [290, 180], [196, 220], [156, 252], [340, 206]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 31})" fill="${i % 3 ? "#c2342f" : "#8d2430"}">${[0, 72, 144, 216, 288].map((r) => `<path transform="rotate(${r})" d="M0 0Q-18-20-8-36Q0-44 8-36Q18-20 0 0"/>`).join("")}<circle r="5" fill="#f6d9a0"/></g>`).join("")}`,
  `<rect width="400" height="300" fill="#43131f"/><path d="M0 40Q100 90 200 50T400 46" fill="none" stroke="#1f0a10" stroke-width="3"/>${[20, 70, 120, 170, 225, 280, 335, 385].map((x, i) => `<circle cx="${x}" cy="${[52, 68, 72, 64, 48, 46, 50, 50][i]}" r="9" fill="#f7d9a0"/>`).join("")}${palm(350, 220, 1, "#2a0c14")}<path d="M0 206H400V300H0Z" fill="#efdcb9"/><path d="M0 206H400V222H0Z" fill="#fff4dc"/>${[60, 130, 260, 330].map((x) => `<path d="M${x - 14} 150h28l-5 34q-9 8-18 0zM${x - 2} 184h4v30h-4zM${x - 12} 212h24v5h-24z" fill="#c2342f"/>`).join("")}<ellipse cx="195" cy="214" rx="46" ry="12" fill="#8d2430"/><path d="M156 208Q195 160 234 208Z" fill="#d98a4e"/>`,
  `<rect width="400" height="300" fill="#efc595"/><circle cx="200" cy="120" r="70" fill="#fbecce"/><path d="M0 150H400V300H0Z" fill="#9c3a40"/>${backs(9, 214, 1, "#b06a52", 10)}${backs(8, 256, 1.2, "#5a1720", 0)}${backs(6, 312, 1.4, "#2a0c14", 0)}`,
  `<rect width="400" height="300" fill="#b9614c"/><path d="M110 30H330V230H110Z" fill="#5a1720"/><path d="M122 42H318V218H122Z" fill="#fbe7c0"/><g stroke="#5a1720" stroke-width="6">${[154, 187, 220, 253, 286].map((x) => `<path d="M${x} 42V218"/>`).join("")}<path d="M122 130H318"/></g><path d="M122 230L20 300H260L318 230Z" fill="#dd9a72"/><path d="M40 150L150 96L98 172L88 148Z" fill="#fff8e6"/><path d="M88 148L150 96L74 142Z" fill="#dcc6a0"/>`,
];

export const photoSvg = (scene: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${SCENES[scene % SCENES.length]}</svg>`;
export const photoUrl = (p: Photo) => (p.src && p.approved ? p.src : `data:image/svg+xml,${encodeURIComponent(photoSvg(p.scene))}`);
