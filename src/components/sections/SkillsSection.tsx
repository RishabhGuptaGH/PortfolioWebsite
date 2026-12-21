"use client";

import { useState } from "react";
import { skillGroups } from "@/data/skills";
import { MaskHeadingReveal } from "@/components/motion/ScrollReveal";
import { PauseIcon, PlayIcon } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

const ACCENT_DOT: Record<string, string> = {
  violet: "bg-[#8B5CF6]",
  cyan: "bg-[#22D3EE]",
  orange: "bg-[#FB923C]",
  rose: "bg-[#F472B6]",
};

/**
 * Grouped skills chips in a slow CSS marquee.
 * - Pauses on hover, focus-within, or explicit pause button.
 * - Freezes as a clean responsive grid under prefers-reduced-motion.
 * - Zero skill percentage bars.
 */
export function SkillsSection() {
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);

  const rowA = [...skillGroups[0]!.items.map((s) => ({ label: s, group: skillGroups[0]! })), ...skillGroups[1]!.items.map((s) => ({ label: s, group: skillGroups[1]! }))];
  const rowB = [...skillGroups[2]!.items.map((s) => ({ label: s, group: skillGroups[2]! })), ...skillGroups[3]!.items.map((s) => ({ label: s, group: skillGroups[3]! }))];

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative overflow-hidden py-[var(--spacing-section)]"
    >
      <div className="mx-auto mb-12 flex max-w-6xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-end">
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FB923C]">
            Capabilities
          </p>
          <MaskHeadingReveal>
            <h2
              id="skills-heading"
              className="font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#f4f5fa]"
            >
              Tools, systems &amp; craft.
            </h2>
          </MaskHeadingReveal>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          disabled={reducedMotion}
          aria-pressed={paused || reducedMotion}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-[#f4f5fa] transition-colors hover:border-white/35 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {paused || reducedMotion ? (
            <>
              <PlayIcon className="h-3.5 w-3.5" />
              <span>Resume marquee</span>
            </>
          ) : (
            <>
              <PauseIcon className="h-3.5 w-3.5" />
              <span>Pause marquee</span>
            </>
          )}
        </button>
      </div>

      {/* Category summary grid (semantic & accessible reference) */}
      <div className="mx-auto mb-10 grid max-w-6xl grid-cols-1 gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <div key={group.label} className="glass-panel p-5">
            <div className="mb-3 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={cn("h-2 w-2 rounded-full", ACCENT_DOT[group.accent])}
              />
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#f4f5fa]">
                {group.label}
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-[#bcc1d6]">
              {group.items.join(" · ")}
            </p>
          </div>
        ))}
      </div>

      {/* Marquee strip (static wrapped grid under prefers-reduced-motion) */}
      {reducedMotion ? (
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2.5 px-5 sm:px-8">
          {[...rowA, ...rowB].map((entry) => (
            <span
              key={`${entry.group.label}-${entry.label}`}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/14 bg-white/[0.04] px-4 py-2 text-sm text-[#f4f5fa]"
            >
              <span
                aria-hidden="true"
                className={cn("h-1.5 w-1.5 rounded-full", ACCENT_DOT[entry.group.accent])}
              />
              <span>{entry.label}</span>
            </span>
          ))}
        </div>
      ) : (
        <div
          className={cn(
            "marquee-region space-y-3.5 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]",
            paused && "marquee-paused",
          )}
        >
          <div className="marquee-track gap-3 pr-3" role="list" aria-label="Primary skills marquee">
            {[...rowA, ...rowA].map((entry, idx) => (
              <div
                key={`a-${entry.label}-${idx}`}
                role="listitem"
                aria-hidden={idx >= rowA.length ? "true" : undefined}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/14 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-[#f4f5fa] backdrop-blur-sm"
              >
                <span
                  aria-hidden="true"
                  className={cn("h-1.5 w-1.5 rounded-full", ACCENT_DOT[entry.group.accent])}
                />
                <span>{entry.label}</span>
              </div>
            ))}
          </div>

          <div
            className="marquee-track-reverse gap-3 pr-3"
            role="list"
            aria-label="Secondary skills marquee"
          >
            {[...rowB, ...rowB].map((entry, idx) => (
              <div
                key={`b-${entry.label}-${idx}`}
                role="listitem"
                aria-hidden={idx >= rowB.length ? "true" : undefined}
                className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-white/14 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-[#f4f5fa] backdrop-blur-sm"
              >
                <span
                  aria-hidden="true"
                  className={cn("h-1.5 w-1.5 rounded-full", ACCENT_DOT[entry.group.accent])}
                />
                <span>{entry.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
