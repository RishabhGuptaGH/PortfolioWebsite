"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

gsap.registerPlugin(SplitText);

interface SwirlingHeadlineProps {
  text: string;
  className?: string;
}

/**
 * Swirling headline:
 * Characters spiral in from scattered, rotated positions and settle, 30ms apart, once.
 * Screen readers hear the plain sentence via aria-label while split markup is aria-hidden.
 * Note: GSAP owns only transform/opacity inside the inner span — never conflicts with Motion.
 */
export function SwirlingHeadline({ text, className }: SwirlingHeadlineProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const split = SplitText.create(el, { type: "chars,words" });

      gsap.fromTo(
        split.chars,
        {
          opacity: 0,
          rotation: (i: number) => ((i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 9)),
          x: (i: number) => Math.sin(i * 1.4) * 24,
          y: (i: number) => Math.cos(i * 1.2) * 28 + 14,
          scale: 0.78,
        },
        {
          opacity: 1,
          rotation: 0,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.76,
          stagger: 0.03,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );

      return () => {
        split.revert();
      };
    }, el);

    return () => ctx.revert();
  }, [text, reducedMotion]);

  return (
    <h1 aria-label={text} className={className}>
      <span ref={containerRef} aria-hidden="true" className="inline-block">
        {text}
      </span>
    </h1>
  );
}
