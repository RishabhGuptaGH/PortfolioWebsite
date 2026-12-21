"use client";

import { useCanUseSvgRefraction, usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Hidden inline SVG filter definition used solely on Chromium desktop
 * when reduced motion is off. All other browsers & phones gracefully use
 * frosted backdrop-filter blur.
 */
export function LiquidGlassFilterDefs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      focusable="false"
    >
      <defs>
        <filter
          id="liquid-glass-filter"
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves={2}
            seed={7}
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation={1.8} result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale={10}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

interface LiquidGlassProps {
  children: React.ReactNode;
  className?: string;
}

export function LiquidGlassSurface({ children, className }: LiquidGlassProps) {
  const canRefract = useCanUseSvgRefraction();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={cn(
        "liquid-glass",
        canRefract && !reducedMotion && "liquid-glass-refractive",
        className,
      )}
    >
      {children}
    </div>
  );
}
