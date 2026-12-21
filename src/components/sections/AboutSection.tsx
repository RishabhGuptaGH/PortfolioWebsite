"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { siteConfig } from "@/data/site";
import { MaskHeadingReveal } from "@/components/motion/ScrollReveal";
import { ScrollBrightenText } from "@/components/motion/ScrollBrightenText";
import { FlashlightOverlay } from "@/components/effects/FlashlightOverlay";
import { FlashlightIcon } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [flashlightOn, setFlashlightOn] = useState(false);

  const closeFlashlight = useCallback(() => setFlashlightOn(false), []);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden py-[var(--spacing-section)]"
    >
      <FlashlightOverlay
        active={flashlightOn && !reducedMotion}
        containerRef={sectionRef}
        onClose={closeFlashlight}
      />

      <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-16">
        {/* Portrait column */}
        <div className="lg:col-span-5">
          <figure className="glass-panel overflow-hidden p-3">
            <div className="overflow-hidden rounded-[1.05rem] bg-[#05060A]">
              <Image
                src={siteConfig.portrait.src}
                alt={siteConfig.portrait.alt}
                width={siteConfig.portrait.width}
                height={siteConfig.portrait.height}
                sizes="(max-width: 1024px) 100vw, 38vw"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <figcaption className="px-2 pb-1 pt-3 font-mono text-[11px] leading-relaxed text-[#989eb6]">
              {siteConfig.portrait.caption}
            </figcaption>
          </figure>
        </div>

        {/* Story column */}
        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#22D3EE]">
              About
            </p>
            <MaskHeadingReveal>
              <h2
                id="about-heading"
                className="font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#f4f5fa]"
              >
                Calm craft, built to last.
              </h2>
            </MaskHeadingReveal>
          </div>

          <ScrollBrightenText paragraphs={siteConfig.aboutParagraphs} />

          {/* Optional Flashlight Mode toggle — sits above overlay so always clickable */}
          <div className="relative z-30 flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              disabled={reducedMotion}
              aria-pressed={flashlightOn && !reducedMotion}
              onClick={() => setFlashlightOn((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50",
                flashlightOn && !reducedMotion
                  ? "border-[#22D3EE] bg-[#22D3EE]/18 text-[#f4f5fa] shadow-[0_0_24px_rgba(34,211,238,0.25)]"
                  : "border-white/20 bg-white/[0.05] text-[#f4f5fa] hover:border-white/35 hover:bg-white/10",
              )}
            >
              <FlashlightIcon className="h-4 w-4" />
              <span>
                {flashlightOn && !reducedMotion
                  ? "Turn off flashlight mode"
                  : "Turn on flashlight mode"}
              </span>
            </button>

            <span className="font-mono text-xs text-[#989eb6]">
              {reducedMotion
                ? "Unavailable with reduced motion enabled"
                : flashlightOn
                  ? "Move pointer or finger to explore · Press Escape to exit"
                  : "Optional reading spotlight · Off by default"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
