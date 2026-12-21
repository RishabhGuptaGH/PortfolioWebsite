"use client";

import { useCallback, useRef } from "react";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  maxPullPx?: number;
}

/**
 * Pulls up to 8px toward the pointer on fine-pointer desktops.
 * Disabled on touch screens and under prefers-reduced-motion.
 */
export function MagneticWrapper({
  children,
  className,
  maxPullPx = 8,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const finePointer = useIsFinePointer();
  const reducedMotion = usePrefersReducedMotion();

  const enabled = finePointer && !reducedMotion;

  const handleMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const pullX = Math.max(-1, Math.min(1, relX)) * Math.min(maxPullPx, 8);
      const pullY = Math.max(-1, Math.min(1, relY)) * Math.min(maxPullPx, 8);
      ref.current.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
    },
    [enabled, maxPullPx],
  );

  const handleLeave = useCallback(() => {
    if (!ref.current) return;
    ref.current.style.transform = "translate3d(0px, 0px, 0)";
  }, []);

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn(
        "inline-flex transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform",
        className,
      )}
    >
      {children}
    </div>
  );
}
