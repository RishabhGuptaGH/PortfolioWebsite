"use client";

import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface ScrollBrightenTextProps {
  paragraphs: readonly string[];
  className?: string;
}

/**
 * About section story: words brighten smoothly from dim slate to full ink as you scroll.
 * Full high contrast shown statically under prefers-reduced-motion.
 */
export function ScrollBrightenText({ paragraphs, className }: ScrollBrightenTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const tokenized = useMemo(
    () => paragraphs.map((paragraph) => paragraph.split(/\s+/).filter(Boolean)),
    [paragraphs],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLSpanElement>("[data-brighten-word]");
      if (words.length === 0) return;

      gsap.fromTo(
        words,
        { opacity: 0.42 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            end: "bottom 48%",
            scrub: 0.45,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className={cn("space-y-6", className)}>
      {tokenized.map((words, pIdx) => (
        <p key={pIdx} className="max-w-[65ch] text-lg leading-relaxed text-[#f4f5fa] md:text-[1.22rem]">
          {words.map((word, wIdx) => (
            <span
              key={`${pIdx}-${wIdx}`}
              data-brighten-word
              className="inline-block mr-[0.28em] will-change-[opacity]"
            >
              {word}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
