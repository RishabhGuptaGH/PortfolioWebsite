import { headers } from "next/headers";
import { getSiteUrl, siteConfig } from "@/data/site";
import { projects } from "@/data/projects";
import { safeJsonLd } from "@/lib/security";
import { SunsetScrollController } from "@/lib/use-sunset-scroll";
import { HeroSection } from "@/components/sections/HeroSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ContactSection } from "@/components/sections/ContactSection";

export default async function HomePage() {
  const reqHeaders = await headers();
  const nonce = reqHeaders.get("x-nonce") ?? undefined;
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY?.trim() ?? "";

  const siteUrl = getSiteUrl();
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    jobTitle: siteConfig.title,
    description: siteConfig.oneLinePitch,
    url: siteUrl,
    sameAs: [siteConfig.social.github, siteConfig.social.linkedin],
  };

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }}
      />
      <SunsetScrollController />
      <HeroSection />
      <SelectedWorkSection items={projects} />
      <AboutSection />
      <SkillsSection />
      <ContactSection turnstileSiteKey={turnstileSiteKey} cspNonce={nonce} />
    </>
  );
}
