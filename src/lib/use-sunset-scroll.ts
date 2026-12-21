"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

gsap.registerPlugin(ScrollTrigger);

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(a: Rgb, b: Rgb, t: number): Rgb {
  return {
    r: Math.round(lerp(a.r, b.r, t)),
    g: Math.round(lerp(a.g, b.g, t)),
    b: Math.round(lerp(a.b, b.b, t)),
  };
}

function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function toRgba({ r, g, b }: Rgb, alpha: number): string {
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

// Night -> Violet -> Warm Dusk (keeping dark contrast high for WCAG 2.2 AA)
const BG_NIGHT: Rgb = { r: 5, g: 6, b: 10 }; // #05060A
const BG_MID: Rgb = { r: 10, g: 7, b: 18 };
const BG_DUSK: Rgb = { r: 19, g: 9, b: 16 }; // subtle warm obsidian dusk

const VIOLET: Rgb = { r: 139, g: 92, b: 246 }; // #8B5CF6
const CYAN: Rgb = { r: 34, g: 211, b: 238 }; // #22D3EE
const ORANGE: Rgb = { r: 251, g: 146, b: 60 }; // #FB923C
const ROSE: Rgb = { r: 244, g: 114, b: 182 }; // #F472B6

function resetNightPalette(root: HTMLElement) {
  root.style.setProperty("--scene-bg", "#05060a");
  root.style.setProperty("--scene-aurora-a", "rgba(139, 92, 246, 0.24)");
  root.style.setProperty("--scene-aurora-b", "rgba(34, 211, 238, 0.16)");
  root.style.setProperty("--scene-aurora-c", "rgba(139, 92, 246, 0.08)");
  root.style.setProperty("--scene-accent-primary", "#8b5cf6");
  root.style.setProperty("--scene-accent-secondary", "#22d3ee");
  root.style.setProperty("--sunset-progress", "0");
}

/**
 * Sunset scroll driver for the home page.
 * Updates CSS custom properties on documentElement as the user scrolls from
 * deep night (#05060A + violet/cyan) into warm dusk (sunset orange/rose) at Contact.
 * Fully disabled under prefers-reduced-motion.
 */
export function SunsetScrollController() {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = document.documentElement;
    if (reducedMotion) {
      resetNightPalette(root);
      return;
    }

    const applyProgress = (rawProgress: number) => {
      const p = Math.max(0, Math.min(1, rawProgress));
      const bg =
        p < 0.55
          ? lerpColor(BG_NIGHT, BG_MID, p / 0.55)
          : lerpColor(BG_MID, BG_DUSK, (p - 0.55) / 0.45);

      const accentPrimary =
        p < 0.5
          ? lerpColor(VIOLET, VIOLET, p * 2)
          : lerpColor(VIOLET, ORANGE, (p - 0.5) / 0.5);

      const accentSecondary =
        p < 0.48
          ? lerpColor(CYAN, VIOLET, p / 0.48)
          : lerpColor(VIOLET, ROSE, (p - 0.48) / 0.52);

      const auroraC = lerpColor(VIOLET, ROSE, p);

      root.style.setProperty("--scene-bg", toHex(bg));
      root.style.setProperty("--scene-aurora-a", toRgba(accentPrimary, lerp(0.24, 0.22, p)));
      root.style.setProperty("--scene-aurora-b", toRgba(accentSecondary, lerp(0.16, 0.2, p)));
      root.style.setProperty("--scene-aurora-c", toRgba(auroraC, lerp(0.08, 0.16, p)));
      root.style.setProperty("--scene-accent-primary", toHex(accentPrimary));
      root.style.setProperty("--scene-accent-secondary", toHex(accentSecondary));
      root.style.setProperty("--sunset-progress", p.toFixed(3));
    };

    applyProgress(0);

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      scrub: true,
      onUpdate: (self) => applyProgress(self.progress),
    });

    return () => {
      trigger.kill();
      resetNightPalette(root);
    };
  }, [reducedMotion]);

  return null;
}
