import { laBtc } from "@/lib/btc";
import { Btc } from "./Btc";
import "../vao/vao.css";
import "./btc.css";

export const metadata = { title: "BTC 12A4" };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ sai?: string }> }) {
  if (await laBtc()) return <Btc canhBao={!process.env.ADMIN_PASSWORD} />;
  const { sai } = await searchParams;
  return <main className="dy" style={{ minHeight: "100svh" }}><section className="dy-gui"><h1>Trang của BTC</h1><p>Nhập mật khẩu BTC (khác mật khẩu xem thiệp).</p>
    <form method="post" action="/btc/vao" style={{ display: "grid", gap: 16, maxWidth: 420 }}><label>Mật khẩu BTC<input name="mk" type="password" required autoComplete="current-password" /></label>
      {sai && <p role="alert"><b>{sai === "nhieu" ? "Thử sai nhiều quá, đợi 15 phút nha." : "Chưa đúng. Thử lại nha."}</b></p>}<div className="dy-nut"><button className="chinh">Vào</button></div></form></section></main>;
}
