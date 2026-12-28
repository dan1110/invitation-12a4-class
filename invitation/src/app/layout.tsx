import type { Metadata, Viewport } from "next";
import { Phudu, VT323, Mynerve, Old_Standard_TT, Be_Vietnam_Pro, Shantell_Sans, Chonburi } from "next/font/google";
import "./globals.css";

const phudu = Phudu({ subsets: ["vietnamese", "latin"], variable: "--f-phudu", preload: false });
const vt = VT323({ weight: "400", subsets: ["vietnamese", "latin"], variable: "--f-vt", preload: false });
const nerve = Mynerve({ weight: "400", subsets: ["vietnamese", "latin"], variable: "--f-nerve", preload: false });
const old = Old_Standard_TT({ weight: ["400", "700"], subsets: ["vietnamese", "latin"], variable: "--f-old", preload: false });
const viet = Be_Vietnam_Pro({ weight: ["400", "500", "700"], subsets: ["vietnamese", "latin"], variable: "--f-viet", preload: false });
const shan = Shantell_Sans({ subsets: ["vietnamese", "latin"], variable: "--f-shan", preload: false });
const chon = Chonburi({ weight: "400", subsets: ["vietnamese", "latin"], variable: "--f-chon", preload: false });

export const metadata: Metadata = {
  title: "10 Năm Thanh Xuân 12A4",
  description: "Thiệp mời họp lớp 12A4.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={[phudu, vt, nerve, old, viet, shan, chon].map((f) => f.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}
