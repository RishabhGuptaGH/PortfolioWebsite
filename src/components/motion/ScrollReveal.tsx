"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface MaskHeadingRevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Heading rises smoothly from a clipped mask when entering the viewport.
 */
export function MaskHeadingReveal({ children, className }: MaskHeadingRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: outer,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, outer);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={outerRef} className={cn("overflow-hidden pb-1", className)}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}

interface ScrollFadeUpProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Cards and blocks fade up 24px on scroll enter, once.
 */
export function ScrollFadeUp({ children, className, delay = 0 }: ScrollFadeUpProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          delay,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay, reducedMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
