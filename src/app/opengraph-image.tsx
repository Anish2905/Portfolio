import { ImageResponse } from "next/og";

export const alt = "Anish Sharma — Full-Stack Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 82% 24%, rgba(23, 212, 184, 0.24), transparent 48%), radial-gradient(circle at 18% 85%, rgba(20, 184, 166, 0.16), transparent 44%), #05070a",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#17d4b8",
            letterSpacing: "0.08em",
          }}
        >
          <span>ANISH SHARMA // PORTFOLIO</span>
          <span style={{ color: "#94a3b8" }}>KOLKATA, INDIA</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            Full-Stack Systems &amp; AI-Native Engineering.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#cbd5e1",
              maxWidth: "960px",
              lineHeight: 1.4,
            }}
          >
            Multi-tenant Hospital EMR, Clinical Analytics &amp; Patient Apps · React, Django, PostgreSQL, Flutter · Claude Code, Antigravity, MCP &amp; Graphify
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "18px",
            color: "#94a3b8",
          }}
        >
          <span
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(23, 212, 184, 0.45)",
              color: "#17d4b8",
            }}
          >
            HLTHTek Optimus · Software Developer
          </span>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(148, 163, 184, 0.28)",
            }}
          >
            Health-a-thon &apos;26 Top 150
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
