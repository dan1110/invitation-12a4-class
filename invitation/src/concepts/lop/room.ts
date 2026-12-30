import * as THREE from "three";
import { EVENT } from "@/content/event";
import { PHOTOS, photoUrl } from "@/content/media";
import { dangReng } from "@/shared/chuong";
import { bum, phan, tronDon } from "@/shared/am";
import { canvasTex, damp, fontOf, loadImg, makeStage } from "@/shared/three";

type V = [number, number, number];
/** Chặng máy quay. fit = bề ngang (mét) phải lọt khung hình, để dọc hay ngang đều thấy đủ. */
const STOPS: Record<string, { look: V; dir: V; fit: number; min: number; max: number }> = {
  trong: { look: [3.1, 1.24, -5.0], dir: [-0.3, 0.42, 1], fit: 1.5, min: 2.6, max: 3 },
  nghe: { look: [3.14, 1.86, -5.0], dir: [-0.3, 0.3, 1], fit: 1.75, min: 2.9, max: 3.4 },
  mo: { look: [0, 1.95, -6.3], dir: [0.05, 0.02, 1], fit: 6.1, min: 5.4, max: 11.5 },
  thiep: { look: [-1.35, 0.95, -0.15], dir: [0.1, 1.05, 0.95], fit: 1.5, min: 2.15, max: 2.6 },
  timeline: { look: [-3.2, 2.15, -4.6], dir: [0.75, 0.1, 1], fit: 4.4, min: 5, max: 8 },
  album: { look: [0, 2.0, 6.3], dir: [0, 0, -1], fit: 5.7, min: 5.6, max: 9 },
  tro: { look: [0, 1.9, -6], dir: [-0.18, 0.12, 1], fit: 6.1, min: 7, max: 11.4 },
  rsvp: { look: [1.4, 0.8, 0.2], dir: [-0.35, 0.55, 1], fit: 2.2, min: 2.5, max: 3.6 },
  giai: { look: [3.9, -0.05, -3.8], dir: [-0.45, 0.7, 1], fit: 3.3, min: 4.2, max: 5.4 },
  lixi: { look: [-0.2, 1.15, -4.75], dir: [0, 0.15, 1], fit: 3.6, min: 3.3, max: 5 },
  kiemtra: { look: [0, 2.25, -6.3], dir: [0, 0.03, 1], fit: 5.9, min: 6.4, max: 9 },
  batmc: { look: [0, 1.0, -2.6], dir: [0, 0.6, 1], fit: 4.8, min: 7, max: 9.5 },
  camon: { look: [0, 1.5, 2.2], dir: [0, 0.55, -1], fit: 4.6, min: 4.6, max: 7 },
  ket: { look: [-4.0, 2.0, -2.5], dir: [1, 0.12, 0.32], fit: 6.2, min: 6, max: 8.6 },
};
const SKY = [[16, "#ffc46b", "#ffb765", 5.2], [17, "#ff8f4d", "#ff8b45", 4.6], [18, "#c2473f", "#e0563d", 2.2], [19.5, "#3a1b3e", "#6b4a8a", 0.7], [22, "#140c22", "#5a5f9a", 0.6], [27, "#140c22", "#5a5f9a", 0.6], [29, "#e79a78", "#ffb08a", 1.8]] as const;

/** Chỗ MC 2 trốn: x, y, z, xoay */
const TRON: [number, number, number, number][] = [[-0.9, 0.16, -5.95, 0.2], [2.3, 0.16, -5.85, -0.2], [0, 0, -3.5, 0], [-1.9, 0.85, -2.6, 0.3], [1.9, 0.85, -2.6, -0.3], [-2.5, 0, -4.2, 0.4], [2.3, 0, -4.1, -0.4], [0, 2.45, -1.5, 0]];

export async function buildRoom(host: HTMLElement, onPhoto: (i: number) => void, onGift: (i: number) => void = () => {}, onCatch: () => void = () => {}) {
  const chalk = await fontOf("--f-shan");
  const S = { stop: "trong", hour: 16, talk: 0 as 0 | 1 | 2, may: "reo" as "reo" | "nghe" | "nghi", vao: -1, le: null as null | { i: number; t: number }, phao: 0, tron: -1, tronT: 0, hien: 1 };
  const cur = { p: new THREE.Vector3(0.8, 1.9, 0), l: new THREE.Vector3(3, 1.3, -4.9), hour: 16, open: 0, nhac: 0, toi: 0 };
  let first = true;
  const st = makeStage(host, frame), { scene, camera } = st;
  const M = (c: string, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const mat = { wall: M("#f0dcae"), wain: M("#8a2a36"), wood: M("#b8703f", 0.6), dark: M("#7c4426", 0.7), floor: M("#c58a68", 0.55), white: M("#fbf3e2"), iron: M("#4a2028"), red: M("#b8232a", 0.5), skin1: M("#f2c9a0"), skin2: M("#dba077"), hair: M("#22120f", 0.6), black: M("#1b1414") };
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };

  // --- phòng: x -5..5, z -6.5..6.5, cao 4.2 ---
  const tile = canvasTex(512, 512, (c) => { c.fillStyle = "#c48a66"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? "#bd7f5b" : "#cd9570"; c.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } });
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(5, 6.5); mat.floor.map = tile; mat.floor.color.set("#fff");
  box(10.4, 0.2, 13.4, mat.floor, 0, -0.1, 0); box(10.4, 0.2, 13.4, M("#f7ead0"), 0, 4.3, 0).castShadow = false;
  for (const z of [-6.6, 6.6]) { box(10.4, 4.2, 0.2, mat.wall, 0, 2.1, z); box(10, 1, 0.05, mat.wain, 0, 0.5, z - Math.sign(z) * 0.12); }
  box(0.2, 4.2, 13.4, mat.wall, 5.1, 2.1, 0); box(0.05, 1, 13, mat.wain, 4.98, 0.5, 0);
  // tường trái có 3 cửa sổ
  box(0.2, 1, 13.4, mat.wain, -5.1, 0.5, 0); box(0.2, 1, 13.4, mat.wall, -5.1, 3.7, 0);
  for (const [z, w] of [[-5.75, 1.9], [-2.2, 1.2], [1.2, 1.2], [5.1, 3.2]]) box(0.2, 2.2, w, mat.wall, -5.1, 2.1, z);
  for (const z of [-3.8, -0.5, 2.55]) {
    for (let i = -3; i <= 3; i++) box(0.03, 2.2, 0.03, mat.iron, -5.1, 2.1, z + i * 0.28);
    box(0.05, 0.05, 2.1, mat.iron, -5.1, 2.1, z);
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(-4.98, 2.1, z + s * 1.05); g.rotation.y = s * -1.15; box(0.05, 2.1, 0.95, mat.wain, 0, 0, s * -0.48 + s * 0.95, g); for (let k = -4; k < 5; k++) box(0.08, 0.03, 0.8, mat.dark, 0, k * 0.21, s * 0.47, g); scene.add(g); }
  }
  const skyM = new THREE.MeshBasicMaterial({ color: "#ffc46b" }); const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), skyM); sky.position.set(-14, 4, 0); sky.rotation.y = Math.PI / 2; scene.add(sky);
  const treeM = new THREE.MeshBasicMaterial({ color: "#8a2f2a" });
  for (const [x, y, z, r] of [[-9, 1.2, -5, 1.7], [-10, 2, -2.4, 1.5], [-9, 0.8, 1, 1.8], [-10, 2.2, 3.6, 1.6]]) { const t = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), treeM); t.position.set(x, y, z); scene.add(t); }

  // --- bảng phấn ---
  const nen = (c: CanvasRenderingContext2D) => {
    const W = 2048, H = 900; c.fillStyle = "#263a33"; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(230,235,220,${0.012 + (i % 4) * 0.006})`; c.beginPath(); c.ellipse((i * 397) % W, (i * 211) % H, 260, 34, i, 0, 7); c.fill(); }
  };
  const chu = (c: CanvasRenderingContext2D) => {
    const W = 2048;
    c.textAlign = "center"; c.fillStyle = "#f4efe0"; c.font = `700 84px ${chalk}`; c.fillText(`${EVENT.time}, ${EVENT.solarLabel}`, W / 2, 104);
    c.font = `800 176px ${chalk}`; c.fillText("10 Năm Thanh Xuân", W / 2, 300);
    c.fillStyle = "#ff9d8a"; c.font = `800 300px ${chalk}`; c.fillText("12A4", W / 2, 590);
    c.strokeStyle = "#ffd98a"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(690, 640); c.quadraticCurveTo(1010, 610, 1370, 646); c.stroke();
    c.fillStyle = "#f4efe0"; c.font = `600 74px ${chalk}`; c.fillText(EVENT.venue, W / 2, 760);
    c.textAlign = "left"; c.font = `500 44px ${chalk}`; c.fillText("Vắng: 0", 66, 640); c.fillText("(vắng có phép", 66, 704); c.fillText("vẫn tính là có)", 66, 760);
    c.textAlign = "right"; c.fillText("Trực nhật:", W - 70, 640); c.fillText("MC 2 (trốn rồi)", W - 70, 704);
    c.textAlign = "left";
  };
  // bảng tự viết: chữ hiện dần từng dòng như có người cầm phấn viết
  const veC = (f: (c: CanvasRenderingContext2D) => void) => { const e = document.createElement("canvas"); e.width = 2048; e.height = 900; f(e.getContext("2d")!); return e; };
  const nenC = veC(nen), chuC = veC(chu); const DONG: [number, number, number, number][] = [[20, 135, 0, 0], [140, 335, 0, 0], [340, 668, 0, 0], [668, 800, 0, 0]];
  { const px = chuC.getContext("2d")!.getImageData(0, 0, 2048, 900).data; for (const d of DONG) { let a = 2048, b = 0; for (let y = d[0]; y < d[1]; y += 3) for (let x = 0; x < 2048; x += 3) if (px[(y * 2048 + x) * 4 + 3] > 20) { if (x < a) a = x; if (x > b) b = x; } d[2] = a; d[3] = Math.max(a, b + 4); } }
  const bangTex = canvasTex(2048, 900, () => {}); let bangP = -1;
  const viet = (p: number) => { if (p === bangP) return; bangP = p; bangTex.redraw((c) => { c.drawImage(nenC, 0, 0); DONG.forEach(([y0, y1, a, b], k) => { const u = Math.min(1, Math.max(0, p * DONG.length - k)); if (u <= 0) return; const w = Math.max(1, (b - a) * u); c.drawImage(chuC, a, y0, w, y1 - y0, a, y0, w, y1 - y0); }); }); };
  viet(0);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 2.5), new THREE.MeshStandardMaterial({ map: bangTex, roughness: 0.95 })); board.position.set(0, 2.2, -6.4); board.receiveShadow = true; scene.add(board);
  box(5.95, 0.12, 0.12, mat.dark, 0, 3.5, -6.42); box(5.95, 0.12, 0.2, mat.dark, 0, 0.92, -6.38); for (const x of [-2.92, 2.92]) box(0.12, 2.6, 0.12, mat.dark, x, 2.2, -6.42);
  for (const [x, c] of [[-0.6, "#fff"], [-0.4, "#ff9d8a"], [0.9, "#ffd98a"]] as const) box(0.12, 0.025, 0.025, M(c), x, 1, -6.32);
  box(7.6, 0.16, 1.9, mat.dark, 0, 0.08, -5.5);

  // --- đồng hồ (kim chạy theo giờ của lịch trình) ---
  const clock = new THREE.Group(); clock.position.set(-3.95, 3.2, -6.42);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 40), [mat.red, new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#fff8e8"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#3b1219"; c.font = `800 38px ${chalk}`; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 1; i < 13; i++) c.fillText(String(i), 128 + Math.sin((i / 6) * Math.PI) * 94, 130 - Math.cos((i / 6) * Math.PI) * 94); }) }), mat.red]);
  face.rotation.set(Math.PI / 2, Math.PI / 2, 0, "XYZ"); clock.add(face);
  const hand = (l: number, w: number, c: string) => { const g = new THREE.Group(); box(w, l, 0.02, M(c), 0, l / 2 - 0.04, 0.06, g); clock.add(g); return g; }; const hH = hand(0.26, 0.045, "#1b1414"), hM = hand(0.4, 0.028, "#b8232a"); scene.add(clock);

  // --- bàn ghế ---
  for (const x of [-1.9, 1.9]) for (let r = 0; r < 4; r++) {
    const z = -2.6 + r * 1.75, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.sin(x * 9 + r * 5) * 0.035; scene.add(g);
    box(2.1, 0.06, 0.62, mat.wood, 0, 0.82, 0, g); box(2, 0.3, 0.04, mat.wood, 0, 0.62, -0.26, g); box(2.1, 0.05, 0.34, mat.wood, 0, 0.47, 0.72, g);
    for (const sx of [-0.92, 0.92]) { box(0.07, 0.8, 0.5, mat.dark, sx, 0.4, 0, g); box(0.07, 0.45, 0.28, mat.dark, sx, 0.22, 0.72, g); }
  }
  const nameTag = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.3), new THREE.MeshStandardMaterial({ map: canvasTex(480, 200, (c) => { c.fillStyle = "#fff8e8"; c.fillRect(0, 0, 480, 200); c.fillStyle = "#8a2a36"; c.fillRect(0, 0, 480, 40); c.font = `700 62px ${chalk}`; c.textAlign = "center"; c.fillText("Chỗ của bạn", 240, 135); }) })); nameTag.rotation.x = -Math.PI / 2; nameTag.position.set(1.5, 0.856, 0.85); scene.add(nameTag);

  // --- tấm thiệp trên bàn, tự mở khi máy quay tới ---
  const inv = new THREE.Group(); inv.position.set(-1.35, 0.862, -0.1); inv.rotation.y = 0.08; scene.add(inv); 
  const inside = canvasTex(700, 940, (c) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 700, 940); c.strokeStyle = "#8a2a36"; c.lineWidth = 6; c.strokeRect(28, 28, 644, 884); c.textAlign = "center"; c.fillStyle = "#8a2a36"; c.font = `600 48px ${chalk}`; c.fillText("Mời bạn về lớp", 350, 140); c.font = `800 215px ${chalk}`; c.fillText("12A4", 350, 350); c.font = `700 60px ${chalk}`; c.fillStyle = "#1b1414"; c.font = `800 120px ${chalk}`; c.fillText(EVENT.time, 350, 490); c.font = `700 56px ${chalk}`; c.fillText(EVENT.solarLabel, 350, 570); c.fillText(EVENT.lunarDate, 350, 640); c.font = `700 48px ${chalk}`; c.fillText(EVENT.venue, 350, 705); c.font = `500 42px ${chalk}`; c.fillText("Trắng, đen, be", 350, 760); [["#fff"], ["#1b1414"], ["#d9c3a0"]].forEach(([f], i) => { c.fillStyle = f; c.strokeStyle = "#1b1414"; c.lineWidth = 3; c.beginPath(); c.arc(260 + i * 90, 825, 32, 0, 7); c.fill(); c.stroke(); }); });
  const cover = canvasTex(700, 940, (c) => { c.fillStyle = "#9c2434"; c.fillRect(0, 0, 700, 940); c.strokeStyle = "#f3d7ad"; c.lineWidth = 5; c.strokeRect(34, 34, 632, 872); c.fillStyle = "#fbecce"; c.textAlign = "center"; c.font = `800 92px ${chalk}`; c.fillText("Gửi", 350, 400); c.fillText("người nhà", 350, 510); });
  const sheet = (m: THREE.Texture) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.832), new THREE.MeshStandardMaterial({ map: m, roughness: 0.9, side: THREE.FrontSide })); o.rotation.x = -Math.PI / 2; o.castShadow = o.receiveShadow = true; return o; };
  inv.add(sheet(inside)); const flap = new THREE.Group(); flap.position.set(-0.31, 0.006, 0); const cv = sheet(cover); cv.position.x = 0.31; flap.add(cv); const lining = sheet(canvasTex(700, 940, (c) => { c.fillStyle = "#f3dcb0"; c.fillRect(0, 0, 700, 940); c.fillStyle = "#8a2a36"; c.textAlign = "center"; c.font = `700 62px ${chalk}`; ["Tới được thì gặp.", "Không tới được", "thì vẫn là", "người nhà."].forEach((s, i) => c.fillText(s, 350, 370 + i * 88)); })); lining.rotation.set(Math.PI / 2, 0, Math.PI); lining.position.set(0.31, -0.002, 0); flap.add(lining); inv.add(flap);

  // --- bàn giáo viên và chiếc điện thoại đang reo ---
  const desk = new THREE.Group(); desk.position.set(3.05, 0.16, -5.1); desk.rotation.y = -0.2; scene.add(desk);
  box(1.7, 0.07, 0.86, mat.wood, 0, 0.84, 0, desk); box(1.56, 0.62, 0.05, mat.wood, 0, 0.5, 0.34, desk); for (const x of [-0.76, 0.76]) box(0.07, 0.82, 0.74, mat.dark, x, 0.41, 0, desk);
  const so = box(0.4, 0.045, 0.52, mat.wain, -0.56, 0.9, 0.06, desk); so.rotation.y = 0.24; const nhan = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.15), new THREE.MeshStandardMaterial({ map: canvasTex(416, 240, (c) => { c.fillStyle = "#fff8e8"; c.fillRect(0, 0, 416, 240); c.fillStyle = "#3b1219"; c.textAlign = "center"; c.font = `700 58px ${chalk}`; c.fillText("Sổ đầu bài", 208, 92); c.font = `800 92px ${chalk}`; c.fillText("12A4", 208, 192); }) })); nhan.rotation.x = -Math.PI / 2; nhan.position.set(0, 0.0235, -0.08); so.add(nhan);
  const dt = new THREE.Group(); dt.position.set(0.14, 0.905, -0.03); dt.scale.setScalar(1.5); desk.add(dt);
  const than = new THREE.Group(); dt.add(than); const nhua = M("#c4242b", 0.32), nhuaDam = M("#6d1220", 0.4);
  const mb = new THREE.Shape([[-0.24, 0], [-0.24, 0.05], [-0.03, 0.25], [0.13, 0.25], [0.2, 0]].map(([x, y]) => new THREE.Vector2(x, y))); const vo = new THREE.Mesh(new THREE.ExtrudeGeometry(mb, { depth: 0.4, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 4 }), nhua); vo.rotation.y = Math.PI / 2; vo.position.x = -0.2; vo.castShadow = vo.receiveShadow = true; than.add(vo);
  for (const x of [-0.12, 0.12]) box(0.045, 0.07, 0.13, nhuaDam, x, 0.295, -0.05, than);
  const so10 = new THREE.Mesh(new THREE.CircleGeometry(0.135, 48), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(512, 512, (c) => { c.fillStyle = "#fff4dc"; c.fillRect(0, 0, 512, 512); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 52px ${chalk}`; for (let i = 0; i < 10; i++) { const a = 0.9 + i * 0.52, x = 256 + Math.sin(a) * 186, y = 256 - Math.cos(a) * 186; c.fillStyle = "#dba077"; c.beginPath(); c.arc(x, y, 43, 0, 7); c.fill(); c.fillStyle = "#4a101d"; c.fillText(String((i + 1) % 10), x, y + 3); } c.fillStyle = "#b8232a"; c.beginPath(); c.arc(256, 256, 104, 0, 7); c.fill(); c.fillStyle = "#fff4dc"; c.font = `800 74px ${chalk}`; c.fillText("12A4", 256, 260); }) }));
  so10.position.set(0, 0.168, 0.153); so10.rotation.x = -0.81; than.add(so10); const vien = new THREE.Mesh(new THREE.TorusGeometry(0.137, 0.012, 10, 48), nhuaDam); vien.position.copy(so10.position); vien.rotation.copy(so10.rotation); than.add(vien);
  const ong = new THREE.Group(); dt.add(ong); const cam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.23, 0], [-0.13, 0.055], [0, 0.07], [0.13, 0.055], [0.23, 0]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 28, 0.034, 14), nhua); cam.castShadow = true; ong.add(cam);
  for (const x of [-0.23, 0.23]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.074, 0.085, 24), nhua); o.position.set(x, -0.025, 0); o.castShadow = true; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24), nhuaDam); n.position.y = -0.045; o.add(n); ong.add(o); }
  class Xoan extends THREE.Curve<THREE.Vector3> { constructor() { super(); } getPoint(u: number, o = new THREE.Vector3()) { const a = u * 6.283 * 15, e = Math.min(1, u * 12, (1 - u) * 12) * 0.02; return o.set(Math.cos(a) * e, Math.sin(a) * e, u); } }
  const day = new THREE.Mesh(new THREE.TubeGeometry(new Xoan(), 240, 0.006, 6), nhuaDam); day.position.set(-0.21, 0.05, -0.06); dt.add(day); const dau = new THREE.Vector3(), day0 = new THREE.Vector3();
  const em = matchMedia("(prefers-reduced-motion:reduce)").matches ? 0.15 : 1;

  // --- hai MC tí hon ---
  const sph = (r: number, m: THREE.Material, x: number, y: number, z: number, p: THREE.Object3D, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; p.add(o); return o; };
  const mk = (who: 1 | 2, x: number) => {
    let tay = null as unknown as { a: THREE.Mesh; p: THREE.Vector3; r: number }; const g = new THREE.Group(), sk = who === 1 ? mat.skin1 : mat.skin2; g.position.set(x, 0.16, -4.75); scene.add(g);
    for (const s of [-1, 1]) { box(0.11, 0.26, 0.13, mat.black, s * 0.09, 0.13, 0, g); const a = box(0.09, 0.32, 0.1, who === 1 ? mat.wain : mat.white, s * 0.27, 0.45, 0.02, g); a.rotation.z = s * (who === 2 && s > 0 ? 2.4 : 0.35); if (who === 2 && s > 0) a.position.set(0.32, 0.66, 0.02); if (s > 0) tay = { a, p: a.position.clone(), r: a.rotation.z }; }
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.42, 20), who === 1 ? mat.wain : mat.white); body.position.y = 0.44; body.castShadow = true; g.add(body);
    const head = new THREE.Group(); head.position.y = 0.93; g.add(head); sph(0.33, sk, 0, 0, 0, head, 1.08, 0.96, 0.95);
    sph(0.345, mat.hair, 0, 0.065, -0.05, head, 1.09, 0.98, 0.96); 
    for (const s of [-1, 1]) { sph(0.036, mat.black, s * 0.125, -0.02, 0.315, head, 1, 1.25, 0.5); sph(0.06, sk, s * 0.355, -0.04, 0, head); if (who === 1) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 8, 28), mat.red); t.position.set(s * 0.125, -0.02, 0.335); head.add(t); } }
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(who === 1 ? 0.035 : 0.075, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#5a1720" })); mouth.position.set(0, -0.12, 0.318); head.add(mouth);
    if (who === 1) { for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 4), mat.black); b.rotation.z = s * Math.PI / 2; b.position.set(s * 0.045, 0.61, 0.18); g.add(b); } }
    else { for (const [a, h] of [[-0.7, 0.2], [-0.35, 0.26], [0, 0.3], [0.35, 0.26], [0.7, 0.2]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.085, h, 8), mat.hair); c.position.set(Math.sin(a) * 0.34, Math.cos(a) * 0.36, 0); c.rotation.z = -a; head.add(c); } const band = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.026, 8, 40), mat.red); band.rotation.x = Math.PI / 2 - 0.12; band.position.y = 0.13; band.scale.set(1.04, 0.98, 1); head.add(band); }
    // xén bớt tóc phía trước mặt
    sph(0.33, sk, 0, -0.05, 0.035, head, 1.0, 0.8, 0.93); return { g, head, mouth, tay };
  };
  const mc = { 1: mk(1, -1.55), 2: mk(2, 1.15) };

  // --- ba hộp quà cạnh bục giảng ---
  const qua: { g: THREE.Group; lid: THREE.Group; tag: THREE.Sprite; s: number; on: number; t: number }[] = [], hop: THREE.Object3D[] = [];
  ([[3.25, -3.85, 0.62, "#b8232a", "#f3d7ad", 0.3], [3.98, -3.55, 0.48, "#fbf0da", "#b8232a", -0.25], [4.55, -3.95, 0.38, "#7c4426", "#ffd98a", 0.5]] as const).forEach(([x, z, s, c, rc, ry], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const m = M(c, 0.6), rb = M(rc, 0.45), h = s * 0.8;
    box(s, h, s, m, 0, h / 2, 0, g); box(s * 1.01, h, s * 0.16, rb, 0, h / 2, 0, g); box(s * 0.16, h, s * 1.01, rb, 0, h / 2, 0, g);
    const lid = new THREE.Group(); lid.position.set(0, h, -s / 2); g.add(lid); box(s * 1.08, s * 0.16, s * 1.08, m, 0, s * 0.08, s / 2, lid); box(s * 1.09, s * 0.165, s * 0.17, rb, 0, s * 0.08, s / 2, lid); box(s * 0.17, s * 0.165, s * 1.09, rb, 0, s * 0.08, s / 2, lid);
    for (const k of [-1, 1]) { const n = new THREE.Mesh(new THREE.TorusGeometry(s * 0.14, s * 0.05, 8, 20), rb); n.position.set(k * s * 0.13, s * 0.24, s / 2); n.rotation.y = k * 0.7; n.scale.set(1, 0.7, 1); lid.add(n); }
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, opacity: 0, depthTest: false, map: canvasTex(512, 200, (c) => { c.fillStyle = "#fff8e8"; c.beginPath(); c.roundRect(6, 6, 500, 188, 30); c.fill(); c.strokeStyle = "#b8232a"; c.lineWidth = 8; c.stroke(); c.fillStyle = "#b8232a"; c.textAlign = "center"; c.font = `800 58px ${chalk}`; c.fillText(["The Early Bird", "Layout Legend", "Social Butterfly"][i], 256, 122); }) }));
    tag.scale.set(0.9, 0.35, 1); tag.position.set(x, h + 0.3, z); tag.renderOrder = 5; scene.add(tag);
    g.traverse((o) => { o.userData.q = i; }); hop.push(g); qua.push({ g, lid, tag, s, on: 0, t: 0 });
  });

  // --- tường ảnh cuối lớp ---
  const photos: THREE.Mesh[] = [];
  PHOTOS.forEach((p, i) => { const g = new THREE.Group(), c = i % 4, r = Math.floor(i / 4); g.position.set(1.95 - c * 1.3, 2.65 - r * 1.22, 6.43); g.rotation.set(0, Math.PI, Math.sin(i * 7) * 0.07); scene.add(g);
    box(1.14, 1.02, 0.02, mat.white, 0, 0, 0, g); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.765), new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.8 })); m.position.set(0, 0.07, 0.014); g.children[0].userData.i = m.userData.i = i; g.add(m); photos.push(m, g.children[0] as THREE.Mesh); sph(0.03, mat.red, 0, 0.47, 0.03, g);
    loadImg(photoUrl(p)).then((im) => { if (!im) return; m.material = new THREE.MeshStandardMaterial({ map: canvasTex(512, 384, (x) => x.drawImage(im, 0, 0, 512, 384)), roughness: 0.8 }); }); });

  // --- quạt trần, dây đèn ---
  const fan = new THREE.Group(); fan.position.set(0, 3.75, -1.5); for (let i = 0; i < 3; i++) { const b = box(1.3, 0.02, 0.2, mat.white, 0.75, 0, 0); const h = new THREE.Group(); h.rotation.y = (i / 3) * 6.283; h.add(b); b.castShadow = false; fan.add(h); } sph(0.14, mat.white, 0, 0, 0, fan); scene.add(fan);
  const bulbM = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ff9a3c", emissiveIntensity: 0 }); const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), bulbM, 66); const mx = new THREE.Matrix4(); let bi = 0;
  for (const z of [-5.6, -3, -0.4]) { const pts: THREE.Vector3[] = []; for (let i = 0; i < 22; i++) { const u = i / 21, y = 3.95 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.42; pts.push(new THREE.Vector3(-4.8 + u * 9.6, y, z)); mx.setPosition(-4.8 + u * 9.6, y - 0.06, z); bulbs.setMatrixAt(bi++, mx); } scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#3b1219" }))); }
  const TAT = new THREE.Color("#5a3a30"), SANG = new THREE.Color("#ffe2a4"); for (let k = 0; k < 66; k++) bulbs.setColorAt(k, TAT); let bat = 0; scene.add(bulbs);
  const denBat = (n: number) => { if (n === bat) return; for (let k = 0; k < 66; k++) bulbs.setColorAt(k, k < n ? SANG : TAT); bulbs.instanceColor!.needsUpdate = true; bat = n; };

  // --- đèn rọi lễ trao giải, giấy màu, pháo hoa ---
  const roi = new THREE.SpotLight("#fff1c8", 0, 14, 0.3, 0.45, 1); roi.position.set(3.4, 4.1, -1.6); scene.add(roi, roi.target);
  type Hat = { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Vector3; w: THREE.Vector3; song: number };
  const mkHat = (n: number, geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let k = 0; k < n; k++) { m.setMatrixAt(k, z); m.setColorAt(k, new THREE.Color("#fff")); } scene.add(m); return { m, h: Array.from({ length: n }, (): Hat => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), w: new THREE.Vector3(), song: 0 })), i: 0 }; };
  const giay = mkHat(280, new THREE.PlaneGeometry(0.05, 0.075), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const phao = mkHat(420, new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshBasicMaterial({ toneMapped: false }));
  const MAU = ["#b8232a", "#ffd98a", "#fff8e8", "#f08a5d", "#3b8f6a", "#5aa0d8", "#e86aa6"].map((c) => new THREE.Color(c));
  const tung = (o: THREE.Vector3, n: number) => { for (let k = 0; k < n; k++) { const q = giay.h[giay.i % giay.h.length]; giay.m.setColorAt(giay.i % giay.h.length, MAU[k % MAU.length]); giay.i++; const a = Math.random() * 6.283, u = Math.sqrt(Math.random()); q.p.copy(o); q.v.set(Math.cos(a) * u * 1.6, 3 + Math.random() * 2.4, Math.sin(a) * u * 1.6); q.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.w.set(4 + Math.random() * 10, 4 + Math.random() * 10, Math.random() * 6); q.song = 1; } giay.m.instanceColor!.needsUpdate = true; };
  const no = () => { const o = new THREE.Vector3(-7.5 - Math.random() * 3, 2.4 + Math.random() * 1.8, -4.8 + Math.random() * 5), c = new THREE.Color().setHSL(Math.random(), 1, 0.6).multiplyScalar(1.8); for (let k = 0; k < 90; k++) { const j = phao.i % phao.h.length, q = phao.h[j]; phao.m.setColorAt(j, c); phao.i++; q.p.copy(o); q.v.randomDirection().multiplyScalar(3 + Math.random() * 0.8); q.song = 1.6; } phao.m.instanceColor!.needsUpdate = true; bum(); };
  const dm = new THREE.Object3D();

  // --- ánh sáng ---
  const hemi = new THREE.HemisphereLight("#fff0d2", "#a8604a", 1.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#ffb765", 5); sun.position.set(-11, 6.2, 2.5); sun.target.position.set(0, 0.4, -1.5); sun.castShadow = true; sun.shadow.mapSize.setScalar(matchMedia("(pointer: coarse)").matches || innerWidth < 900 ? 1024 : 1536); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 26 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; scene.add(sun, sun.target);
  const warm = [-4, 1].map((z) => { const l = new THREE.PointLight("#ffb45a", 0, 14, 1.4); l.position.set(0, 2.7, z); scene.add(l); return l; });
  const back = new THREE.PointLight("#ffe2b8", 7, 8, 1.5); back.position.set(0, 3, 3.6); scene.add(back);
  scene.background = new THREE.Color("#3b1219");

  // --- máy bay giấy ---
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.3, -0.2, 0.05, 0.2, 0, 0, 0.2, 0, 0, -0.3, 0, 0, 0.2, 0.2, 0.05, 0.2, 0, 0, -0.3, 0, -0.1, 0.2, 0, 0, 0.2], 3)); pg.computeVertexNormals();
  const planes: { o: THREE.Mesh; t: number; a: THREE.Vector3; b: THREE.Vector3 }[] = []; const pm = new THREE.MeshStandardMaterial({ color: "#fffaf0", side: THREE.DoubleSide });

  const A = new THREE.Color(), B = new THREE.Color(), tp = new THREE.Vector3(), tl = new THREE.Vector3();
  const Z = new THREE.Vector3(0, 0, 1); let fovH = 1;
  st.onSize((w, h) => { const portrait = w < h; camera.fov = portrait ? 62 : 44; fovH = 2 * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * (w / h)); if (portrait) camera.setViewOffset(w, h, 0, h * 0.13, w, h); else camera.setViewOffset(w, h, -w * 0.0, h * 0.06, w, h); first = true; });

  function frame(t: number, dt: number) {
    const s = STOPS[S.stop] ?? STOPS.mo; tl.set(...s.look); const d = Math.min(s.max, Math.max(s.min, s.fit / 2 / Math.tan(fovH / 2)));
    tp.set(...s.dir).normalize().multiplyScalar(d).add(tl); tp.x = THREE.MathUtils.clamp(tp.x, -4.6, 4.6); tp.z = THREE.MathUtils.clamp(tp.z, -6, 6.2); tp.y = THREE.MathUtils.clamp(tp.y, 0.6, 3.9);
    const k = first ? 1e3 : 2.6; first = false; for (const q of ["x", "y", "z"] as const) { cur.p[q] = damp(cur.p[q], tp[q], k, dt || 0.016); cur.l[q] = damp(cur.l[q], tl[q], k * 1.15, dt || 0.016); }
    camera.position.copy(cur.p); camera.position.x += Math.sin(t * 0.4) * 0.03; camera.position.y += Math.sin(t * 0.55) * 0.02; camera.lookAt(cur.l);
    cur.hour = damp(cur.hour, S.hour, 2.4, dt); const h = cur.hour; let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] < h) i++;
    const [h0, c0, l0, p0] = SKY[i], [h1, c1, l1, p1] = SKY[i + 1], u = THREE.MathUtils.clamp((h - h0) / (h1 - h0), 0, 1);
    skyM.color.copy(A.set(c0).lerp(B.set(c1), u)); sun.color.copy(A.set(l0).lerp(B.set(l1), u)); sun.intensity = p0 + (p1 - p0) * u; sun.position.y = 6.2 - Math.min(3, (h - 16) * 1.6);
    cur.toi = damp(cur.toi, S.stop === "giai" && S.le ? 1 : 0, 3, dt); const tt = 1 - cur.toi * 0.78;
    const night = THREE.MathUtils.smoothstep(h, 17.2, 19) * (1 - THREE.MathUtils.smoothstep(h, 28, 29)); hemi.intensity = (1.5 - night * 1.05) * tt; sun.intensity *= tt; roi.intensity = cur.toi * 70; warm.forEach((l) => (l.intensity = night * 7)); bulbM.emissiveIntensity = night * 0.9; treeM.color.set("#8a2f2a").lerp(B.set("#1c0c1a"), night); back.intensity = 7 + night * 5;
    hH.rotation.z = -((h % 12) / 12) * 6.283; hM.rotation.z = -(h % 1) * 6.283;
    cur.open = damp(cur.open, S.stop === "thiep" ? 1 : 0, 2.2, dt); flap.rotation.z = cur.open * 2.95;
    fan.rotation.y += dt * 3;
    // vào lớp: đèn dây bật từng bóng, phấn viết bảng
    if (S.vao >= 0) { S.vao += dt; denBat(Math.min(66, Math.floor(Math.max(0, S.vao - 0.15) * 50))); viet(Math.min(1, Math.max(0, Math.round((S.vao - 0.6) / 3.6 * 60) / 60))); }
    // lễ trao giải: trống dồn 1,5 giây, hộp rung mạnh dần, rồi bật nắp tung giấy màu
    const le = S.le; if (le) { le.t += dt; const q = qua[le.i]; roi.target.position.copy(q.g.position); if (le.t < 1.5) q.g.rotation.z = Math.sin(t * 40) * 0.08 * (le.t / 1.5) * em; else if (!q.on) { q.g.rotation.z = 0; q.on = 1; tung(q.g.position.clone().setY(q.s * 0.9), 160); } }
    // hạt: giấy màu rơi lả tả rồi nằm trên sàn, pháo hoa tàn dần
    for (const [k, q] of giay.h.entries()) { if (!q.song) continue; if (q.p.y > 0.006) { q.v.y -= 5 * dt; q.v.multiplyScalar(1 - 2.2 * dt); q.p.addScaledVector(q.v, dt); q.r.x += q.w.x * dt; q.r.y += q.w.y * dt; } else { q.p.y = 0.006; q.r.set(-Math.PI / 2, 0, q.r.z); } dm.position.copy(q.p); dm.rotation.set(q.r.x, q.r.y, q.r.z); dm.scale.setScalar(1); dm.updateMatrix(); giay.m.setMatrixAt(k, dm.matrix); }
    giay.m.instanceMatrix.needsUpdate = true;
    if (S.stop === "ket") { S.phao -= dt; if (S.phao <= 0) { S.phao = 0.8 + Math.random() * 0.7; no(); } }
    for (const [k, q] of phao.h.entries()) { if (q.song <= 0) continue; q.song -= dt; q.v.y -= 1.3 * dt; q.v.multiplyScalar(1 - 1.4 * dt); q.p.addScaledVector(q.v, dt); dm.position.copy(q.p); dm.rotation.set(0, 0, 0); dm.scale.setScalar(Math.max(0, q.song / 1.6)); dm.updateMatrix(); phao.m.setMatrixAt(k, dm.matrix); }
    phao.m.instanceMatrix.needsUpdate = true;
    // chuông reo từng hồi; nhấc máy thì ống nghe bay lên, dây xoắn giãn theo
    const reo = S.may === "reo" && dangReng(t) ? em : 0; than.rotation.z = Math.sin(t * 52) * 0.022 * reo; cur.nhac = damp(cur.nhac, S.may === "nghe" ? 1 : 0, 4.5, dt); const nh = cur.nhac;
    ong.position.set(0.05 * nh + Math.sin(t * 60) * 0.006 * reo, 0.335 + nh * 0.27 + Math.abs(Math.sin(t * 46)) * 0.03 * reo + (S.talk ? Math.abs(Math.sin(t * 9)) * 0.022 * nh * em : 0), -0.05 + nh * 0.1); ong.rotation.set(-0.3 * nh, 0.25 * nh, Math.sin(t * 52) * 0.05 * reo - nh * (0.42 + Math.sin(t * 1.3) * 0.05));
    dau.set(-0.23, -0.06, 0).applyEuler(ong.rotation).add(ong.position); day.scale.z = Math.max(0.05, day0.copy(dau).sub(day.position).length()); day.quaternion.setFromUnitVectors(Z, day0.normalize());
    for (const [i, q] of qua.entries()) { q.t = damp(q.t, q.on, 6, dt); const h = q.s * 0.8; q.lid.rotation.x = -q.t * 2.1; q.lid.position.y = h + Math.sin(q.t * Math.PI) * 0.08; q.g.rotation.z = S.stop === "giai" && !q.on ? Math.sin(t * 5 + i * 2) * 0.025 * em : 0; q.tag.material.opacity = q.t; q.tag.position.y = h + 0.25 + q.t * 0.45; }
    // MC 2 trốn học: hiện ở một chỗ, chừng 1,6 giây lại chạy chỗ khác
    if (S.tron >= 0) { S.tronT += dt; if (S.tronT > 1.6) doiCho(); } S.hien = Math.min(1, S.hien + dt * 5);
    { const g = mc[2].g, c = S.tron >= 0 ? TRON[S.tron] : null; if (c) { g.position.set(c[0], c[1], c[2]); g.rotation.y = c[3]; g.scale.setScalar(0.3 + 0.7 * S.hien); } else { g.position.set(1.15, 0.16, -4.75); g.rotation.y = 0; g.scale.setScalar(1); } }
    for (const n of [1, 2] as const) { const m = mc[n], on = S.talk === n, y0 = n === 2 && S.tron >= 0 ? TRON[S.tron][1] : 0.16; m.g.position.y = y0 + (on ? Math.abs(Math.sin(t * 7)) * 0.13 : 0); m.head.rotation.z = Math.sin(t * (n === 1 ? 1.1 : 2.3)) * (n === 1 ? 0.03 : 0.13); m.head.rotation.y = Math.sin(t * 0.7 + n) * 0.22 + (n === 1 ? 0.15 : -0.15); m.mouth.scale.y = on ? 1 + Math.abs(Math.sin(t * 13)) * 1.1 : 1; }
    // cuối thiệp: hai MC quay ra vẫy tay
    for (const n of [1, 2] as const) { const m = mc[n], vay = S.stop === "ket" && !(n === 2 && S.tron >= 0); if (vay) { m.tay.a.position.set(0.32, 0.66, 0.02); m.tay.a.rotation.z = 2.5 + Math.sin(t * 9 + n) * 0.45 * em; m.g.rotation.y = Math.atan2(camera.position.x - m.g.position.x, camera.position.z - m.g.position.z); } else { m.tay.a.position.copy(m.tay.p); m.tay.a.rotation.z = m.tay.r; if (n === 1) m.g.rotation.y = 0; } }
    for (const p of planes) { if (p.t >= 1) continue; p.t = Math.min(1, p.t + dt * 0.75); const e = p.t; const pr = p.o.position.clone(); p.o.position.lerpVectors(p.a, p.b, e); p.o.position.y += Math.sin(e * Math.PI) * 0.8; p.o.position.x += Math.sin(e * 6.283) * 0.6; if (e < 1) p.o.lookAt(p.o.position.clone().multiplyScalar(2).sub(pr)), p.o.rotateY(Math.PI); }
  }

  function doiCho() { let k = S.tron; while (k === S.tron) k = Math.floor(Math.random() * TRON.length); S.tron = k; S.tronT = 0; S.hien = 0; }
  const ray = new THREE.Raycaster(), m2 = new THREE.Vector2();
  st.start();
  return {
    go(stop: string) { S.stop = stop; if (stop !== "batmc") S.tron = -1; }, hour(h: number) { S.hour = h; }, talk(w: 0 | 1 | 2) { S.talk = w; }, phone(m: "reo" | "nghe" | "nghi") { S.may = m; }, jump() { first = true; },
    throwPlane() { const o = new THREE.Mesh(pg, pm); o.castShadow = true; scene.add(o); const n = planes.length; planes.push({ o, t: 0, a: camera.position.clone().add(new THREE.Vector3(0.3, -0.5, -0.8)), b: new THREE.Vector3(((n * 1.37) % 4.4) - 2.2, 1.5 + ((n * 0.61) % 1.5), -6.25) }); if (planes.length > 14) { const x = planes.shift()!; scene.remove(x.o); } },
    tap(x: number, y: number) {
      m2.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(m2, camera);
      if (S.stop === "album") { const hit = ray.intersectObjects(photos)[0]; if (hit) onPhoto(hit.object.userData.i); }
      if (S.stop === "giai") { const hit = ray.intersectObjects(hop, true)[0]; if (hit) onGift(hit.object.userData.q); }
      if (S.stop === "batmc" && S.tron >= 0 && ray.intersectObject(mc[2].g, true).length) { doiCho(); onCatch(); }
    },
    gift(i: number) { qua.forEach((q) => (q.on = 0)); S.le = { i, t: 0 }; tronDon(1.5); },
    intro(hieuUng: boolean) { if (hieuUng) { S.vao = 0; phan(4, 0.9, 0.6); } else { S.vao = -1; denBat(66); viet(1); } },
    party() { tung(mc[2].g.position.clone().setY(mc[2].g.position.y + 1), 120); },
    hide(on: boolean) { if (on) doiCho(); else S.tron = -1; },
    dispose: st.dispose,
  };
}
export type Room = Awaited<ReturnType<typeof buildRoom>>;
