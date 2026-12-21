"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ProjectItem } from "@/data/projects";
import { ProjectCard } from "@/components/motion/ProjectCard";
import { FollowCursorLabel } from "@/components/motion/FollowCursorLabel";
import { MaskHeadingReveal } from "@/components/motion/ScrollReveal";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { useIsDesktopWidth, usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface SelectedWorkSectionProps {
  items: readonly ProjectItem[];
}

/**
 * Selected work showcase:
 * - On desktop (with motion enabled): panels stack via native CSS sticky positioning
 *   while GSAP ScrollTrigger gently scales back & dims each panel as the next slides over it.
 * - On phones or reduced motion: simple clean vertical list with zero pinning.
 */
export function SelectedWorkSection({ items }: SelectedWorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const [hoveringPanel, setHoveringPanel] = useState(false);

  const isDesktop = useIsDesktopWidth(1024);
  const reducedMotion = usePrefersReducedMotion();
  const { navigateWithSilk } = usePageTransition();

  const pinStackEnabled = isDesktop && !reducedMotion;

  useEffect(() => {
    const container = stackRef.current;
    if (!container || !pinStackEnabled) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-stack-panel]");
      panels.forEach((panel, index) => {
        const inner = panel.querySelector<HTMLElement>("[data-stack-inner]");
        const nextPanel = panels[index + 1];
        if (!inner || !nextPanel) return;

        gsap.to(inner, {
          scale: 0.92,
          opacity: 0.56,
          ease: "none",
          scrollTrigger: {
            trigger: nextPanel,
            start: "top 85%",
            end: "top 20%",
            scrub: true,
          },
        });
      });
    }, container);

    return () => ctx.revert();
  }, [pinStackEnabled, items.length]);

  const handleArchiveClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigateWithSilk("/work");
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-heading"
      className="relative mx-auto w-full max-w-6xl px-5 py-[var(--spacing-section)] sm:px-8"
    >
      <FollowCursorLabel active={hoveringPanel} label="View project" />

      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#a78bfa]">
            Selected work
          </p>
          <MaskHeadingReveal>
            <h2
              id="work-heading"
              className="font-display text-[clamp(2rem,4.4vw,3.7rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#f4f5fa]"
            >
              Case studies shaped with precision.
            </h2>
          </MaskHeadingReveal>
        </div>

        <Link
          href="/work"
          onClick={handleArchiveClick}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#f4f5fa] transition-colors hover:border-white/30 hover:text-[#22D3EE]"
        >
          <span>Explore all projects</span>
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>

      <div
        ref={stackRef}
        className={cn(
          "relative flex flex-col",
          pinStackEnabled ? "gap-16 pb-16" : "gap-8",
        )}
      >
        {items.map((project, index) => (
          <div
            key={project.slug}
            data-stack-panel
            className={cn(
              pinStackEnabled && "sticky",
            )}
            style={
              pinStackEnabled
                ? { top: `${96 + Math.min(index, 3) * 18}px`, zIndex: index + 1 }
                : undefined
            }
          >
            <div data-stack-inner className="origin-top will-change-transform">
              <ProjectCard
                project={project}
                onHoverChange={setHoveringPanel}
                priority={index === 0}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
