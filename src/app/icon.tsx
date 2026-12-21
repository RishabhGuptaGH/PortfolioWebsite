import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "9px",
          background: "linear-gradient(135deg, #8B5CF6, #22D3EE)",
          color: "#05060A",
          fontSize: 15,
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        {siteConfig.monogram}
      </div>
    ),
    { ...size },
  );
}
