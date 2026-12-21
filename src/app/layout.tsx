import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getSiteUrl, siteConfig } from "@/data/site";
import { AppProviders } from "@/components/providers/AppProviders";
import { SkipLink } from "@/components/ui/SkipLink";
import { SiteLoader } from "@/components/ui/SiteLoader";
import { FilmGrainAndAurora } from "@/components/ui/FilmGrainAndAurora";
import { Navigation } from "@/components/layout/Navigation";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

// Self-hosted at build time via next/font (zero runtime font CDN requests)
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#05060A",
  colorScheme: "dark",
};

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${siteConfig.name} — ${siteConfig.title}`,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.oneLinePitch,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: `${siteConfig.name} — ${siteConfig.title}`,
      description: siteConfig.oneLinePitch,
      url: siteUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} — ${siteConfig.title}`,
      description: siteConfig.oneLinePitch,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

// Per-request CSP nonces require dynamic rendering
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Reading request headers opts the tree into per-request rendering with nonce support
  const reqHeaders = await headers();
  const nonce = reqHeaders.get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      data-nonce={nonce ? "active" : "none"}
    >
      <body className="min-h-screen antialiased selection:bg-[#8B5CF6]/40 selection:text-white">
        <SkipLink />
        <FilmGrainAndAurora />
        <AppProviders>
          <SiteLoader />
          <Navigation />
          <main id="main-content" tabIndex={-1} className="relative z-10 outline-none">
            {children}
          </main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
