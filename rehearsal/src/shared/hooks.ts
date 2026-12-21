"use client";
import { useEffect, useRef, useState } from "react";
import { EVENT } from "@/content/event";

export function useCountdown() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const f = () => setMs(+new Date(EVENT.startsAt) - Date.now());
    f(); const t = setInterval(f, 1000); return () => clearInterval(t);
  }, []);
  const v = Math.max(0, ms ?? 0), p = (n: number) => String(Math.floor(n)).padStart(2, "0");
  return { ready: ms !== null, days: ms !== null && ms < 0 ? -1 : Math.floor(v / 864e5), d: p(v / 864e5), h: p((v / 36e5) % 24), m: p((v / 6e4) % 60), s: p((v / 1e3) % 60) };
}

/** Gọi fn một lần khi phần tử lọt vào giữa màn hình */
export function useSeen<T extends HTMLElement>(fn: () => void) {
  const ref = useRef<T>(null), cb = useRef(fn); cb.current = fn;
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); cb.current(); } }, { rootMargin: "-45% 0px -45% 0px" });
    o.observe(el); return () => o.disconnect();
  }, []);
  return ref;
}

export const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches;
export const pick = <T,>(a: T[], not?: T): T => { const b = a.filter((x) => x !== not); return b[Math.floor(Math.random() * b.length)]; };
