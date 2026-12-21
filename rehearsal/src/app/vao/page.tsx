import "../duyet/duyet.css";
export const metadata = { title: "12A4" };
export default async function Page({ searchParams }: { searchParams: Promise<{ toi?: string; sai?: string }> }) {
  const { toi = "", sai } = await searchParams;
  return <main className="dy" style={{ minHeight: "100svh" }}><section className="dy-gui"><h1>Trang này của lớp</h1><p>Nhập mật khẩu người gửi link đã đưa cho bạn.</p>
    <form method="post" action="/vao/gui" style={{ display: "grid", gap: 16, maxWidth: 420 }}><input type="hidden" name="toi" value={toi} /><label>Mật khẩu<input name="mk" type="password" required autoComplete="current-password" /></label>{sai && <p role="alert"><b>Chưa đúng. Bạn thử lại nha.</b></p>}<div className="dy-nut"><button className="chinh">Vào xem</button></div></form></section></main>;
}
