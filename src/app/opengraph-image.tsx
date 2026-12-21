import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";

export const size = { width: 1200, height: 630 };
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
          padding: "72px",
          background:
            "radial-gradient(circle at 20% 20%, rgba(139,92,246,0.45), transparent 52%), radial-gradient(circle at 82% 76%, rgba(34,211,238,0.34), transparent 52%), #05060A",
          color: "#F4F5FA",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#22D3EE",
          }}
        >
          <span>{siteConfig.monogram}</span>
          <span>&bull;</span>
          <span>Portfolio</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: 82, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.02 }}>
            {siteConfig.name}
          </div>
          <div style={{ fontSize: 32, color: "#BCC1D6", maxWidth: "900px", lineHeight: 1.35 }}>
            {siteConfig.title}
          </div>
        </div>

        <div style={{ fontSize: 22, color: "#989EB6" }}>
          {siteConfig.oneLinePitch}
        </div>
      </div>
    ),
    { ...size },
  );
}
