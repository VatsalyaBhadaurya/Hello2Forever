import { ImageResponse } from "next/og";

export const alt =
  "From Hello to Forever — a stochastic hazard model of falling in love";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#faf8f3",
          color: "#1c1c1c",
          padding: 72,
        }}
      >
        {/* top: tagline pill */}
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "2px solid #e7e1d4",
              borderRadius: 999,
              padding: "10px 22px",
              fontSize: 26,
              color: "#555555",
            }}
          >
            A stochastic model of falling in love
          </div>
        </div>

        {/* middle: title + subtitle */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 800, letterSpacing: -2 }}>
            <span style={{ color: "#1c1c1c" }}>From&nbsp;</span>
            <span style={{ color: "#1f4e9c" }}>Hello</span>
            <span style={{ color: "#1c1c1c" }}>&nbsp;to&nbsp;</span>
            <span style={{ color: "#1f4e9c" }}>Forever</span>
          </div>
          <div style={{ display: "flex", fontSize: 36, color: "#555555", marginTop: 20 }}>
            7.1% of conversations become forever. Here&apos;s the math.
          </div>
        </div>

        {/* bottom: domain + author */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", fontSize: 30, color: "#1f4e9c", fontWeight: 600 }}>
            hello2forever.vatsalyaaa.me
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#999999" }}>
            Vatsalya Bhadaurya
          </div>
        </div>

        {/* mascot, top-right */}
        <div style={{ position: "absolute", top: 70, right: 76, display: "flex" }}>
          <svg width="300" height="225" viewBox="0 0 200 150" fill="none">
            <g transform="translate(77,-2) scale(1.9)">
              <path d="M12 21C12 21 3 14 3 8C3 5 5 3 8 3C10 3 12 5 12 7C12 5 14 3 16 3C19 3 21 5 21 8C21 14 12 21 12 21Z" fill="#b23a3a" />
            </g>
            <path d="M34 100 L27 119 L54 103 Z" fill="#1f4e9c" />
            <rect x="16" y="46" width="80" height="58" rx="22" fill="#1f4e9c" />
            <circle cx="45" cy="72" r="8" fill="#ffffff" />
            <circle cx="71" cy="72" r="8" fill="#ffffff" />
            <circle cx="47" cy="73" r="3.6" fill="#15306b" />
            <circle cx="69" cy="73" r="3.6" fill="#15306b" />
            <path d="M43 85 Q58 97 73 85" stroke="#ffffff" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M168 107 L174 125 L150 109 Z" fill="#fdfbf6" />
            <rect x="106" y="52" width="80" height="58" rx="22" fill="#fdfbf6" stroke="#1f4e9c" strokeWidth="4" />
            <circle cx="134" cy="78" r="6.5" fill="#1c1c1c" />
            <circle cx="160" cy="78" r="6.5" fill="#1c1c1c" />
            <circle cx="123" cy="90" r="5.5" fill="#b23a3a" opacity="0.18" />
            <circle cx="171" cy="90" r="5.5" fill="#b23a3a" opacity="0.18" />
            <path d="M132 91 Q146 101 160 91" stroke="#1c1c1c" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    ),
    { ...size },
  );
}
