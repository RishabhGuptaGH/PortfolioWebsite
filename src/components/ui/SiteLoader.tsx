"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { siteConfig } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

const STORAGE_KEY = "portfolio_loader_seen_v1";

/**
 * Progressive-enhancement loader:
 * - Shows at most once per session.
 * - Finishes under 1.0s (well below the 1.2s ceiling).
 * - Initial state is hidden (`false`) in SSR HTML, so content is NEVER blocked
 *   if scripts fail or are slow to hydrate.
 */
export function SiteLoader() {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    let hideTimer: number | undefined;

    const rafId = window.requestAnimationFrame(() => {
      try {
        if (window.sessionStorage.getItem(STORAGE_KEY) === "1") {
          return;
        }
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        return;
      }

      setVisible(true);
      hideTimer = window.setTimeout(() => {
        setVisible(false);
      }, 820);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="site-loader"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#05060A]"
          initial={{ opacity: 0.98 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] } }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <span className="font-display text-2xl font-medium tracking-[0.22em] text-[#f4f5fa]">
              {siteConfig.monogram}
            </span>
            <div className="h-[1px] w-36 overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full w-full origin-left bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
