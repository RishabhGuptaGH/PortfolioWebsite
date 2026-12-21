"use client";

import { useEffect, useRef } from "react";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/reduced-motion";

interface FollowCursorLabelProps {
  active: boolean;
  label?: string;
}

/**
 * Small "View project" label trailing the pointer on desktop project panels.
 * Keeps the native system cursor visible at all times.
 * Disabled on touch screens and under prefers-reduced-motion.
 */
export function FollowCursorLabel({ active, label = "View project" }: FollowCursorLabelProps) {
  const finePointer = useIsFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const nodeRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ tx: 0, ty: 0, cx: 0, cy: 0 });

  const enabled = finePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled || !active) return;

    let rafId = 0;

    const onMove = (event: PointerEvent) => {
      posRef.current.tx = event.clientX + 18;
      posRef.current.ty = event.clientY + 18;
    };

    const tick = () => {
      const p = posRef.current;
      p.cx += (p.tx - p.cx) * 0.2;
      p.cy += (p.ty - p.cy) * 0.2;
      if (nodeRef.current) {
        nodeRef.current.style.transform = `translate3d(${p.cx.toFixed(1)}px, ${p.cy.toFixed(1)}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, enabled]);

  if (!enabled || !active) return null;

  return (
    <div
      ref={nodeRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 rounded-full border border-white/25 bg-[#090b12]/88 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#f4f5fa] shadow-xl backdrop-blur-md"
    >
      {label}
    </div>
  );
}
