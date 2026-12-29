import * as THREE from "three";

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement("canvas"); el.width = w; el.height = h;
  const c = el.getContext("2d")!; draw(c);
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return Object.assign(t, { redraw(f: (c: CanvasRenderingContext2D) => void) { c.clearRect(0, 0, w, h); f(c); t.needsUpdate = true; } });
};
/** Nạp font của Next để vẽ lên canvas, trả về tên họ font */
export async function fontOf(cssVar: string) {
  const fam = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim() || "sans-serif";
  try { await document.fonts.load(`700 60px ${fam}`, "12A4 Năm Thanh Xuân Trường Vườn Đồi Quán ưởờế"); } catch { /* dùng font dự phòng */ }
  return fam;
}
export const loadImg = (src: string) => new Promise<HTMLImageElement | null>((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

export function makeStage(host: HTMLElement, frame: (t: number, dt: number) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, 0.05, 80);
  let raf = 0, last = performance.now(), on = false; const subs: ((w: number, h: number) => void)[] = [];
  const size = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; subs.forEach((f) => f(w, h)); camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size);
  const loop = (n: number) => { raf = requestAnimationFrame(loop); if (document.hidden) return; const dt = Math.min(0.05, (n - last) / 1000); last = n; frame(n / 1000, dt); renderer.render(scene, camera); };
  return {
    renderer, scene, camera,
    onSize(f: (w: number, h: number) => void) { subs.push(f); },
    start() { if (on) return; on = true; ro.observe(host); size(); raf = requestAnimationFrame(loop); },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect();
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
export const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
export const hasGL = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
