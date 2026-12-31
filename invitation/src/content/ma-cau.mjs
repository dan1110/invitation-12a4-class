/** Mã ngắn cho một câu thoại (FNV-1a 32 bit), dùng chung cho script thu âm và trang web. */
export function maCau(who, text) { let h = 0x811c9dc5; for (const ch of `${who}|${text}`) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); }
