import { laBtc } from "@/lib/btc";
import { KHO, NHOM } from "@/lib/anh";
import { Anh } from "./Anh";
import "./anh.css";

export const metadata = { title: "Ảnh lớp 12A4" };
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ sai?: string }> }) {
  const { sai } = await searchParams;
  const dem: Record<string, number> = {}; for (const a of KHO.khac) dem[a.nhom] = (dem[a.nhom] ?? 0) + 1;
  return <Anh coQuyen={await laBtc()} sai={sai ?? ""} chon={KHO.chon} dem={Object.entries(NHOM).map(([id, ten]) => ({ id, ten, n: dem[id] ?? 0 })).filter((x) => x.n)} />;
}
