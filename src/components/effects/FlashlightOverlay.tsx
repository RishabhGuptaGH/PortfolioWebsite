"use client";

import { useEffect, useState } from "react";

interface FlashlightOverlayProps {
  active: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}

/**
 * Optional About section flashlight mode (off by default).
 * Dims the About section and casts a soft circle of light following the pointer or finger.
 * Visible toggle button and Escape key turn it off cleanly.
 */
export function FlashlightOverlay({
  active,
  containerRef,
  onClose,
}: FlashlightOverlayProps) {
  const [pos, setPos] = useState({ x: 50, y: 45 });

  useEffect(() => {
    if (!active) return;

    const el = containerRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const updateFromClient = (clientX: number, clientY: number) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
      setPos({
        x: Math.max(0, Math.min(100, x)),
        y: Math.max(0, Math.min(100, y)),
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      updateFromClient(event.clientX, event.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      updateFromClient(touch.clientX, touch.clientY);
    };

    window.addEventListener("keydown", onKeyDown);
    el?.addEventListener("pointermove", onPointerMove, { passive: true });
    el?.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      el?.removeEventListener("pointermove", onPointerMove);
      el?.removeEventListener("touchmove", onTouchMove);
    };
  }, [active, containerRef, onClose]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
      style={{
        background: `radial-gradient(240px circle at ${pos.x}% ${pos.y}%, rgba(5, 6, 10, 0) 0%, rgba(5, 6, 10, 0.56) 52%, rgba(5, 6, 10, 0.92) 100%)`,
      }}
    />
  );
}
