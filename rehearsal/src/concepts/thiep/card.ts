import * as THREE from "three";
import { PHOTOS, photoUrl } from "@/content/media";
import { canvasTex, damp, fontOf, loadImg, makeStage } from "@/shared/three";
import { cover, scenes } from "./art";

const W = 4.4, H = 3.2, PX = 1100 / W, OPEN = THREE.MathUtils.degToRad(102), GAP = 0.012;
/** Thiệp nổi thật: tờ k vừa là phông của cảnh k, vừa là sàn của cảnh k+1.
 *  Lớp giấy luôn song song với phông, nên lật tờ là cảnh cũ tự gập xuống, cảnh mới tự dựng lên. */
export async function buildCard(host: HTMLElement, onPhoto: (i: number) => void) {
  const font = await fontOf("--f-chon"), imgs = await Promise.all(PHOTOS.map((p) => loadImg(photoUrl(p))));
  let hour = 16; const art = scenes(font, () => hour, imgs), N = art.length;
  const S = { page: 0, open: 0, tx: 0, ty: 0 }, cur = { page: 0, open: 0, tx: 0, ty: 0 };
  const st = makeStage(host, frame), { scene, camera } = st; scene.background = new THREE.Color("#7d1c2c");
  const paper = (map: THREE.Texture, cut = false) => new THREE.MeshStandardMaterial({ map, roughness: 1, side: cut ? THREE.DoubleSide : THREE.FrontSide, alphaTest: cut ? 0.5 : 0 });
  const geo = (h: number) => new THREE.PlaneGeometry(W, h).translate(0, h / 2, 0); // gốc ở nếp gấp
  const root = new THREE.Group(); scene.add(root);
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const big = Math.round(H * PX);
  // mặt trước của tờ hướng về người xem khi dựng; mặt sau ngửa lên khi nằm
  const leaf = (front: (c: CanvasRenderingContext2D, H: number) => void, rear: (c: CanvasRenderingContext2D, H: number) => void) => {
    const g = new THREE.Group(), ft = canvasTex(1100, big, (c) => front(c, big)), rt = canvasTex(1100, big, (c) => rear(c, big));
    const f = new THREE.Mesh(geo(H), paper(ft)), r = new THREE.Mesh(geo(H), paper(rt)); r.rotation.y = Math.PI; r.position.z = -0.004; f.castShadow = f.receiveShadow = r.receiveShadow = r.castShadow = true; g.add(f, r); root.add(g); return { g, ft };
  };
  // Khi nằm, đầu tờ hướng về người xem nên hoạ tiết phải lộn ngược mới đọc đúng chiều
  const flip = (f: (c: CanvasRenderingContext2D, H: number) => void) => (c: CanvasRenderingContext2D, h: number) => { c.save(); c.translate(1100, h); c.rotate(Math.PI); f(c, h); c.restore(); };
  const floor0 = mesh(geo(H), paper(canvasTex(1100, big, (c) => art[0].floor(c, big)), true));
  const leaves = art.map((a, k) => leaf(a.back, flip(k === N - 1 ? cover(font) : art[k + 1].floor)));
  const pops = art.map((a) => a.layers.map((l) => { const h = Math.round(l.h * PX), t = canvasTex(1100, h, (c) => l.draw(c, h)); return { ...l, t, px: h, o: mesh(geo(l.h), paper(t, true)) }; }));

  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: "#8f2233", roughness: 1 })); cloth.rotation.x = -Math.PI / 2; cloth.position.y = -0.03; cloth.receiveShadow = true; scene.add(cloth);
  scene.fog = new THREE.Fog("#7d1c2c", 12, 26);
  scene.add(new THREE.HemisphereLight("#fff2dc", "#c2624e", 2.1)); const key = new THREE.DirectionalLight("#ffe9c6", 2.7); key.position.set(-3.6, 7, 6); key.target.position.set(0, 0.6, 0.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 18 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.015; key.shadow.radius = 4; scene.add(key, key.target);

  // cánh phượng rơi
  const ps = new THREE.Shape(); ps.moveTo(0, -0.08); ps.quadraticCurveTo(-0.11, 0.02, -0.04, 0.08); ps.quadraticCurveTo(0, 0.1, 0.04, 0.08); ps.quadraticCurveTo(0.11, 0.02, 0, -0.08);
  const petals = new THREE.InstancedMesh(new THREE.ShapeGeometry(ps), new THREE.MeshStandardMaterial({ color: "#e0443a", side: THREE.DoubleSide }), 26); petals.castShadow = true; scene.add(petals); const D = new THREE.Object3D();
  const quiet = matchMedia("(prefers-reduced-motion:reduce)").matches; petals.visible = !quiet;

  let dist = 9, portrait = true;
  st.onSize((w, h) => { portrait = w < h * 0.95; camera.fov = portrait ? 40 : 32; const hf = 2 * Math.atan(Math.tan((camera.fov * Math.PI) / 360) * (w / h)); dist = portrait ? Math.max(8.6, (W + 0.35) / 2 / Math.tan(hf / 2) + 1.5) : Math.max(9.4, (W * 1.75) / 2 / Math.tan(hf / 2)); if (portrait) camera.setViewOffset(w, h, 0, h * 0.13, w, h); else camera.setViewOffset(w, h, -w * 0.17, h * 0.02, w, h); });

  const ang = (k: number) => (k < 0 ? 0 : cur.open * OPEN * (1 - THREE.MathUtils.smoothstep(cur.page - k, 0, 1)));
  const put = (o: THREE.Object3D, a: number) => { o.rotation.x = Math.PI / 2 - a; }; // a = 0: nằm về phía người xem, 90°: đứng
  function frame(t: number, dt: number) {
    if (quiet) { cur.page = S.page; cur.open = S.open; } else { const v = S.page - cur.page; cur.page += Math.sign(v) * Math.min(Math.abs(v), dt * Math.max(0.75, Math.abs(v) * 1.1)); cur.open = damp(cur.open, S.open, 2.4, dt); if (S.open - cur.open < 0.002 && S.open) cur.open = 1; }
    cur.tx = damp(cur.tx, S.tx, 5, dt); cur.ty = damp(cur.ty, S.ty, 5, dt);
    put(floor0, 0); floor0.position.y = -0.01;
    leaves.forEach(({ g }, k) => { const a = ang(k); put(g, a); g.position.set(0, Math.cos(a) * GAP * (k + 1), -Math.sin(a) * GAP * (k + 1)); });
    pops.forEach((ls, k) => { const lo = ang(k - 1), up = ang(k), vis = up - lo > 0.03; ls.forEach((l, i) => { l.o.visible = vis; if (!vis) return; put(l.o, up); const off = GAP * (k + 0.4 + i * 0.08); l.o.position.set(0, Math.sin(lo) * l.d + Math.cos(lo) * off, Math.cos(lo) * l.d - Math.sin(lo) * off); }); });
    const el = THREE.MathUtils.lerp(1.12, 0.33, cur.open) + cur.ty * 0.28, az = cur.tx * 0.62 + (quiet ? 0 : Math.sin(t * 0.5) * 0.035); const cy = THREE.MathUtils.lerp(0, 1.25, cur.open), cz = THREE.MathUtils.lerp(1.6, 0.75, cur.open);
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, cz + Math.cos(az) * Math.cos(el) * dist); camera.lookAt(0, cy, cz);
    if (!quiet) { for (let i = 0; i < 26; i++) { const u = (t * 0.07 + i * 0.137) % 1; D.position.set(((i * 1.93) % 9) - 4.5 + Math.sin(t + i) * 0.3, 5.2 - u * 5.3, ((i * 1.31) % 6) - 2); D.rotation.set(t + i, t * 0.7 + i * 2, i); D.updateMatrix(); petals.setMatrixAt(i, D.matrix); } petals.instanceMatrix.needsUpdate = true; }
  }
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(); st.start();
  return {
    page(n: number) { S.page = n; }, open() { S.open = 1; }, tilt(x: number, y: number) { S.tx = THREE.MathUtils.clamp(x, -1, 1); S.ty = THREE.MathUtils.clamp(y, -0.7, 1); }, jump(n: number) { S.page = cur.page = n; S.open = cur.open = 1; },
    hour(h: number) { hour = h; leaves[2].ft.redraw((c) => art[2].back(c, big)); const l = pops[2][0]; l.t.redraw((c) => l.draw(c, l.px)); },
    tap(x: number, y: number) { if (S.page !== 3) return; const r = host.getBoundingClientRect(); m.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(m, camera); const hits = ray.intersectObjects(pops[3].map((l) => l.o)); for (const h of [...hits].reverse().length ? hits : []) { const i = pops[3].findIndex((l) => l.o === h.object), n = i === 2 ? 2 : 3, px = h.uv!.x * 1100, w = n === 3 ? 356 : 386, c = Math.round((px - 550) / w + (n - 1) / 2), top = i === 0 ? 443 : i === 1 ? 328 : 276; if (c < 0 || c >= n || h.uv!.y * pops[3][i].px > top) continue; onPhoto(i * 3 + c); return; } },
    dispose: st.dispose,
  };
}
export type Card = Awaited<ReturnType<typeof buildCard>>;
