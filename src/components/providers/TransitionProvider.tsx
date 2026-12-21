"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

interface ProjectExpandPayload {
  href: string;
  src: string;
  alt: string;
  rect: { top: number; left: number; width: number; height: number };
}

interface TransitionContextValue {
  navigateWithSilk: (href: string) => void;
  navigateWithProjectExpand: (payload: ProjectExpandPayload) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Coordinates two mutually exclusive page transitions (under 800ms each):
 * 1) Silk page sweep between main routes (e.g., / <-> /work).
 * 2) Project image expansion when clicking a project card into /work/[slug].
 * Never plays both at the same time. Falls back to instant navigation or gentle
 * fade under prefers-reduced-motion.
 */
export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reducedMotion = usePrefersReducedMotion();

  const [silkPhase, setSilkPhase] = useState<"idle" | "enter" | "exit">("idle");
  const [expandState, setExpandState] = useState<ProjectExpandPayload | null>(null);
  const [expandSettled, setExpandSettled] = useState(false);

  const pendingPathRef = useRef<string | null>(null);
  const activeModeRef = useRef<"none" | "silk" | "expand">("none");
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Once pathname updates, reveal the destination smoothly
  useEffect(() => {
    if (pendingPathRef.current && pathname === pendingPathRef.current) {
      pendingPathRef.current = null;
      if (activeModeRef.current === "silk") {
        setSilkPhase("exit");
        const t = window.setTimeout(() => {
          setSilkPhase("idle");
          activeModeRef.current = "none";
        }, 380);
        timersRef.current.push(t);
      } else if (activeModeRef.current === "expand") {
        setExpandSettled(true);
        const t = window.setTimeout(() => {
          setExpandState(null);
          setExpandSettled(false);
          activeModeRef.current = "none";
        }, 420);
        timersRef.current.push(t);
      }
    }
  }, [pathname]);

  const navigateWithSilk = useCallback(
    (href: string) => {
      if (href === pathname || activeModeRef.current !== "none") {
        router.push(href);
        return;
      }

      if (reducedMotion) {
        router.push(href);
        return;
      }

      clearTimers();
      activeModeRef.current = "silk";
      pendingPathRef.current = href.split("#")[0] || href;
      setSilkPhase("enter");

      const pushTimer = window.setTimeout(() => {
        router.push(href);
      }, 280);

      // Safety fallback in case navigation is slow or aborted
      const safetyTimer = window.setTimeout(() => {
        if (activeModeRef.current === "silk") {
          setSilkPhase("exit");
          const endTimer = window.setTimeout(() => {
            setSilkPhase("idle");
            activeModeRef.current = "none";
            pendingPathRef.current = null;
          }, 360);
          timersRef.current.push(endTimer);
        }
      }, 760);

      timersRef.current.push(pushTimer, safetyTimer);
    },
    [clearTimers, pathname, reducedMotion, router],
  );

  const navigateWithProjectExpand = useCallback(
    (payload: ProjectExpandPayload) => {
      if (payload.href === pathname || activeModeRef.current !== "none") {
        router.push(payload.href);
        return;
      }

      if (reducedMotion) {
        router.push(payload.href);
        return;
      }

      clearTimers();
      activeModeRef.current = "expand";
      pendingPathRef.current = payload.href;
      setExpandSettled(false);
      setExpandState(payload);

      const pushTimer = window.setTimeout(() => {
        router.push(payload.href);
      }, 220);

      const safetyTimer = window.setTimeout(() => {
        if (activeModeRef.current === "expand") {
          setExpandSettled(true);
          const endTimer = window.setTimeout(() => {
            setExpandState(null);
            setExpandSettled(false);
            activeModeRef.current = "none";
            pendingPathRef.current = null;
          }, 320);
          timersRef.current.push(endTimer);
        }
      }, 780);

      timersRef.current.push(pushTimer, safetyTimer);
    },
    [clearTimers, pathname, reducedMotion, router],
  );

  const value = useMemo(
    () => ({
      navigateWithSilk,
      navigateWithProjectExpand,
      isTransitioning: silkPhase !== "idle" || expandState !== null,
    }),
    [expandState, navigateWithProjectExpand, navigateWithSilk, silkPhase],
  );

  return (
    <TransitionContext.Provider value={value}>
      {children}

      {/* Silk page sweep overlay (main routes only, under 800ms) */}
      <AnimatePresence>
        {silkPhase !== "idle" && (
          <motion.div
            key="silk-overlay"
            aria-hidden="true"
            className="silk-sweep pointer-events-none fixed inset-0 z-50 origin-bottom"
            initial={{ y: "102%", opacity: 0.96, borderTopLeftRadius: "36%", borderTopRightRadius: "36%" }}
            animate={
              silkPhase === "enter"
                ? { y: "0%", opacity: 1, borderTopLeftRadius: "0%", borderTopRightRadius: "0%" }
                : { y: "-102%", opacity: 0.94, borderBottomLeftRadius: "28%", borderBottomRightRadius: "28%" }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: EASE }}
          />
        )}
      </AnimatePresence>

      {/* Project image expansion overlay (project cards only, never with silk sweep) */}
      <AnimatePresence>
        {expandState && (
          <motion.div
            key="project-expand-backdrop"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 bg-[#05060A]"
            initial={{ opacity: 0 }}
            animate={{ opacity: expandSettled ? 0 : 0.92 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <motion.img
              src={expandState.src}
              alt=""
              className="fixed object-cover shadow-2xl"
              initial={{
                top: expandState.rect.top,
                left: expandState.rect.left,
                width: expandState.rect.width,
                height: expandState.rect.height,
                borderRadius: 24,
                opacity: 1,
              }}
              animate={
                expandSettled
                  ? {
                      top: "clamp(96px, 12vh, 140px)",
                      left: "50%",
                      x: "-50%",
                      width: "min(1152px, calc(100vw - 40px))",
                      height: "min(640px, 60vh)",
                      borderRadius: 24,
                      opacity: 0,
                    }
                  : {
                      top: "clamp(96px, 12vh, 140px)",
                      left: "50%",
                      x: "-50%",
                      width: "min(1152px, calc(100vw - 40px))",
                      height: "min(640px, 60vh)",
                      borderRadius: 24,
                      opacity: 1,
                    }
              }
              transition={{ duration: 0.42, ease: EASE }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error("usePageTransition must be used inside TransitionProvider");
  }
  return ctx;
}
