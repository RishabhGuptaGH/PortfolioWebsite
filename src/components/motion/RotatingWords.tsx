"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PauseIcon, PlayIcon } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

interface RotatingWordsProps {
  words: readonly string[];
}

/**
 * Morphs the role word every 3 seconds without shifting layout
 * (reserved width from longest word via invisible grid overlay),
 * includes an accessible pause/resume button, and freezes under prefers-reduced-motion.
 */
export function RotatingWords({ words }: RotatingWordsProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const longestWord = useMemo(
    () => words.reduce((a, b) => (b.length > a.length ? b : a), words[0] ?? ""),
    [words],
  );

  useEffect(() => {
    if (reducedMotion || paused || words.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, words.length]);

  const currentWord = words[index] ?? words[0] ?? "";

  return (
    <div className="inline-flex flex-wrap items-center gap-3">
      <span className="inline-grid items-center overflow-hidden font-mono text-sm uppercase tracking-[0.18em] text-[#22D3EE]">
        {/* Hidden sizer locks width & prevents CLS */}
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {longestWord}
        </span>
        {reducedMotion ? (
          <span className="col-start-1 row-start-1 whitespace-nowrap">{currentWord}</span>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={currentWord}
              className="col-start-1 row-start-1 whitespace-nowrap"
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              {currentWord}
            </motion.span>
          </AnimatePresence>
        )}
      </span>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        disabled={reducedMotion}
        aria-pressed={paused || reducedMotion}
        aria-label={paused ? "Resume rotating role titles" : "Pause rotating role titles"}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#bcc1d6] transition-colors duration-200 hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
      >
        {paused || reducedMotion ? (
          <PlayIcon className="h-3 w-3" />
        ) : (
          <PauseIcon className="h-3 w-3" />
        )}
      </button>
    </div>
  );
}
