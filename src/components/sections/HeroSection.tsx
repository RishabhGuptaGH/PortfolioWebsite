import Link from "next/link";
import { siteConfig } from "@/data/site";
import { SwirlingHeadline } from "@/components/motion/SwirlingHeadline";
import { RotatingWords } from "@/components/motion/RotatingWords";
import { LiquidGlassSurface } from "@/components/ui/LiquidGlass";
import { MagneticWrapper } from "@/components/ui/MagneticButton";
import { ShowpieceLoader } from "@/components/effects/ShowpieceLoader";
import { ArrowDownRightPlaceholder, ArrowRightIcon } from "@/components/ui/Icons-extra";

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl items-center px-5 pb-20 pt-28 sm:px-8 lg:pt-32"
    >
      <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Text column — server rendered immediately for crisp LCP */}
        <div className="relative z-10 space-y-7 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 font-mono text-xs text-[#d6dae8]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#22D3EE] shadow-[0_0_12px_#22D3EE]"
              />
              {siteConfig.availability}
            </span>
          </div>

          <div className="space-y-4">
            <RotatingWords words={siteConfig.rotatingRoles} />

            <SwirlingHeadline
              text={siteConfig.name}
              className="font-display text-[clamp(2.85rem,7.8vw,6.4rem)] font-medium leading-[0.98] tracking-[-0.04em] text-[#f4f5fa]"
            />

            <p className="max-w-[52ch] text-lg leading-relaxed text-[#c6cbe0] sm:text-xl">
              {siteConfig.oneLinePitch}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MagneticWrapper>
              <LiquidGlassSurface className="rounded-full">
                <a
                  href="#work"
                  className="relative z-10 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6]/45 to-[#22D3EE]/35 px-7 py-3.5 text-sm font-semibold text-[#f8fafc] transition-colors duration-200 hover:from-[#8B5CF6]/65 hover:to-[#22D3EE]/50 sm:text-base"
                >
                  <span>View work</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </a>
              </LiquidGlassSurface>
            </MagneticWrapper>

            <MagneticWrapper>
              <LiquidGlassSurface className="rounded-full">
                <a
                  href="#contact"
                  className="relative z-10 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-[#f4f5fa] transition-colors duration-200 hover:text-[#22D3EE] sm:text-base"
                >
                  <span>Contact me</span>
                  <ArrowDownRightPlaceholder className="h-4 w-4" />
                </a>
              </LiquidGlassSurface>
            </MagneticWrapper>
          </div>

          <p className="font-mono text-xs text-[#989eb6]">
            Placeholder profile &mdash; edit{" "}
            <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[#d6dae8]">
              src/data/site.ts
            </code>{" "}
            and{" "}
            <Link href="/work" className="underline decoration-white/30 underline-offset-4 hover:text-[#22D3EE]">
              view all template entries
            </Link>
            .
          </p>
        </div>

        {/* Single lazy 3D showpiece scene */}
        <div className="relative lg:col-span-5">
          <ShowpieceLoader />
        </div>
      </div>
    </section>
  );
}
