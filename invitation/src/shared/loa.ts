/** Cho điện thoại phát tiếng như trình phát nhạc.
 *  iPhone mặc định coi tiếng của trang web là "tiếng phụ": gạt nút im lặng là tắt hết (chuông, nhạc, MC).
 *  1) Safari mới: navigator.audioSession.type = "playback".
 *  2) Safari cũ: phát một đoạn im lặng bằng thẻ <audio> trong lần chạm đầu, máy sẽ chuyển sang chế độ phát nhạc.
 *  Đồng thời "mở khoá" giọng đọc của MC (iPhone chỉ cho đọc nếu lần đọc đầu tiên nằm trong một cú chạm). */
type Nav = Navigator & { audioSession?: { type: string } };
let xong = false;
const IM = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
export function moLoa() {
  try { const n = navigator as Nav; if (n.audioSession) n.audioSession.type = "playback"; } catch { /* máy không hỗ trợ */ }
}
function chamDau() {
  if (xong) return; xong = true; moLoa();
  try { const a = new Audio(IM); a.setAttribute("playsinline", ""); a.play().catch(() => {}); } catch { /* */ }
  try { if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance("a"); u.volume = 0; u.rate = 2; u.lang = "vi-VN"; speechSynthesis.speak(u); } } catch { /* */ }
  (["touchend", "click", "keydown"] as const).forEach((e) => removeEventListener(e, chamDau, true));
}
if (typeof window !== "undefined") { moLoa(); (["touchend", "click", "keydown"] as const).forEach((e) => addEventListener(e, chamDau, { capture: true, passive: true })); }
