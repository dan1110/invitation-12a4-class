import { MCS, type Mood } from "@/content/mc";

/** Hình vẽ tạm. Điền MCS[n].image là thay được bằng ảnh thật. */
export function Mc({ who, mood = "thuong" }: { who: 1 | 2; mood?: Mood }) {
  if (MCS[who].image) return <img src={MCS[who].image} alt={MCS[who].name} />;
  const skin = who === 1 ? "#f2cba4" : "#e2ab80", hair = who === 1 ? "#241318" : "#3a1a17";
  const brow = { thuong: 0, cuoi: -3, quau: 8, soc: -9, batluc: -5 }[mood];
  const eyes =
    mood === "cuoi" ? <path d="M62 98q10-13 20 0M118 98q10-13 20 0" /> :
    mood === "batluc" ? <path d="M62 97h20M118 97h20" /> : null;
  const mouth = {
    thuong: <path d="M88 124q12 8 24 0" fill="none" stroke="#5a1720" strokeWidth="5" strokeLinecap="round" />,
    cuoi: <path d="M78 116h44q-3 28-22 28t-22-28z" fill="#5a1720" />,
    quau: <path d="M86 130q14-13 28 0" fill="none" stroke="#5a1720" strokeWidth="5" strokeLinecap="round" />,
    soc: <ellipse cx="100" cy="130" rx="11" ry="15" fill="#5a1720" />,
    batluc: <path d="M84 128q8-7 16 0t16 0" fill="none" stroke="#5a1720" strokeWidth="5" strokeLinecap="round" />,
  }[mood];
  return (
    <svg viewBox="0 0 200 250" role="img" aria-label={MCS[who].name}>
      {who === 1 ? (
        <g>
          <path d="M42 250Q40 172 78 160H122Q160 172 158 250Z" fill="#fbf3e2" />
          <path d="M54 250Q50 176 78 162L100 204L122 162Q150 176 146 250Z" fill="#7a1c2b" />
          <path d="M100 172l-22-11v23zM100 172l22-11v23z" fill="#1b1414" />
          <path d="M132 208l38-10 8 32-38 10z" fill="#fffaf0" stroke="#c9ab7c" strokeWidth="2" />
          <path d="M140 214l24-6M142 222l24-6" stroke="#7a1c2b" strokeWidth="3" />
        </g>
      ) : (
        <g>
          <path d="M40 250Q38 174 76 160H124Q162 174 160 250Z" fill="#fffaf0" />
          <path d="M80 160L100 190L120 160L132 172L108 200V250H92V200L68 172Z" fill="#e8d8ba" />
          <path d="M56 196h26v24H56z" fill="none" stroke="#c9ab7c" strokeWidth="3" />
          <path d="M20 236L4 196L52 206L48 228Z" fill="#c2342f" /><path d="M48 208l14 3-3 16-13-1z" fill="#1b1414" />
        </g>
      )}
      <path d="M84 146h32v24q-16 14-32 0z" fill={skin} style={{ filter: "brightness(.88)" }} />
      <circle cx="36" cy="102" r="12" fill={skin} /><circle cx="164" cy="102" r="12" fill={skin} />
      <path d="M36 88Q36 26 100 26T164 88Q166 156 100 156T36 88Z" fill={skin} />
      {who === 1
        ? <path d="M30 92Q22 14 98 12Q176 10 170 92Q160 72 150 58Q110 66 72 46Q48 62 42 90Z" fill={hair} />
        : <g><path d="M28 90L14 58L38 52L30 22L62 28L74 0L98 20L126 0L134 26L168 18L162 50L188 58L170 92Q158 66 100 66T28 90Z" fill={hair} /><path d="M32 74Q100 42 168 74L166 58Q100 28 34 58Z" fill="#c2342f" /></g>}
      <g stroke="#241318" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d={`M58 ${80 - brow / 3}L84 ${80 + brow}`} /><path d={`M142 ${80 - brow / 3}L116 ${80 + brow}`} />
        {eyes ?? <g fill="#241318" stroke="none"><circle cx="72" cy="98" r={mood === "soc" ? 5 : 8} /><circle cx="128" cy="98" r={mood === "soc" ? 5 : 8} /><circle cx="75" cy="95" r="2.5" fill="#fff" /><circle cx="131" cy="95" r="2.5" fill="#fff" /></g>}
      </g>
      {who === 1 && <g fill="none" stroke="#7a1c2b" strokeWidth="4"><circle cx="72" cy="98" r="19" /><circle cx="128" cy="98" r="19" /><path d="M91 96q9-6 18 0" /></g>}
      {who === 2 && <path d="M48 116l12 6M140 122l12-6" stroke="#c97a5c" strokeWidth="4" strokeLinecap="round" />}
      {mood === "batluc" && <path d="M158 56q-12 18 0 22 12-4 0-22z" fill="#9fc3cf" />}
      {mouth}
    </svg>
  );
}
