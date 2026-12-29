import { EVENT } from "@/content/event";

const ics = () => {
  const z = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, ""), s = new Date(EVENT.startsAt), e = new Date(+s + 5.5 * 36e5), esc = (t: string) => t.replace(/[,;]/g, "\\$&");
  const t = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//12A4//Hop lop//VI", "BEGIN:VEVENT", `UID:${z(s)}@12a4`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(s)}`, `DTEND:${z(e)}`, `SUMMARY:${esc(EVENT.name)}`, `LOCATION:${esc(`${EVENT.venue}, ${EVENT.address}`)}`, `DESCRIPTION:${esc(EVENT.nhac)}`,
    ...["-P1D", "-PT3H"].flatMap((x) => ["BEGIN:VALARM", "ACTION:DISPLAY", `TRIGGER:${x}`, `DESCRIPTION:${esc(EVENT.name)}`, "END:VALARM"]), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const u = URL.createObjectURL(new Blob([t], { type: "text/calendar;charset=utf-8" })), a = document.createElement("a"); a.href = u; a.download = "hop-lop-12A4.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
};

/** Ngày + giờ có mặt, thông tin quan trọng nhất của thiệp. gon: chỉ ngày giờ, không địa chỉ và nút. */
export function Hen({ gon, nhac = true }: { gon?: boolean; nhac?: boolean }) {
  return (
    <div className={`hen ${gon ? "gon" : ""}`}>
      <p className="hen-gio"><b>{EVENT.time}</b><span><strong>{EVENT.solarLabel}</strong>{EVENT.lunarDate}</span></p>
      {nhac && <p className="hen-nhac">{EVENT.nhac}</p>}
      {!gon && <><p className="hen-cho"><strong>{EVENT.venue}</strong>{EVENT.address}</p>
        <p className="hen-nut"><button type="button" onClick={ics}>Lưu vào lịch</button><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${EVENT.venue}, H679+VP8 Đông Ninh Hòa, Khánh Hòa`)}`} target="_blank" rel="noreferrer">Chỉ đường</a></p></>}
    </div>
  );
}
