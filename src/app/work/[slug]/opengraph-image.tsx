import { ImageResponse } from "next/og";
import { getProjectBySlug } from "@/data/projects";
import { siteConfig } from "@/data/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  const title = project?.title ?? "Case Study";
  const category = project?.category ?? "Portfolio";
  const summary = project?.summary ?? siteConfig.oneLinePitch;
  const from = project?.accentFrom ?? "#8B5CF6";
  const to = project?.accentTo ?? "#22D3EE";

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
          background: `radial-gradient(circle at 18% 24%, ${from}55, transparent 52%), radial-gradient(circle at 84% 78%, ${to}44, transparent 54%), #05060A`,
          color: "#F4F5FA",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#BCC1D6",
          }}
        >
          <span>{siteConfig.name}</span>
          <span>{category}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: 78, fontWeight: 600, letterSpacing: "-0.035em", lineHeight: 1.04 }}>
            {title}
          </div>
          <div style={{ fontSize: 28, color: "#D0D4E6", maxWidth: "920px", lineHeight: 1.4 }}>
            {summary}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 20, color: "#22D3EE" }}>
          {`Case study ${project?.indexLabel ?? ""}`}
        </div>
      </div>
    ),
    { ...size },
  );
}
