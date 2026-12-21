"use client";

import { useEffect, useRef, useState } from "react";
import { useCanvasCoordinator } from "@/components/providers/CanvasCoordinator";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
  lineWidth: number;
  hue: string;
}

interface PondRippleProps {
  /** Incrementing this counter triggers one larger confirmation ripple. */
  successPulseCount: number;
  children: React.ReactNode;
  className?: string;
}

/**
 * Calm water-surface ripple effect behind the Contact section.
 * - Tap or click anywhere on the background sends out soft concentric rings.
 * - Successful form submission triggers one larger dusk-glow ripple.
 * - Pauses rendering when off screen, tab hidden, or when Hero ParticleShowpiece holds the mutex.
 * - Disabled under prefers-reduced-motion (shows a calm static dusk sheen).
 */
export function PondRippleSurface({
  successPulseCount,
  children,
  className,
}: PondRippleProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ripplesRef = useRef<RippleRing[]>([]);
  const rafRef = useRef<number | null>(null);
  const prevPulseRef = useRef(successPulseCount);

  const reducedMotion = usePrefersReducedMotion();
  const { activeCanvas, requestCanvas } = useCanvasCoordinator();
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.08 },
    );
    observer.observe(el);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const wantsRipple = inView && tabVisible && !reducedMotion;
    requestCanvas("ripple", wantsRipple);
    return () => requestCanvas("ripple", false);
  }, [inView, tabVisible, reducedMotion, requestCanvas]);

  const canAnimate = inView && tabVisible && !reducedMotion && activeCanvas === "ripple";

  const drawFrame = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrapper);

    const render = () => {
      const rect = wrapper.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Subtle reflective surface gradient
      const bgGrad = ctx.createRadialGradient(
        rect.width * 0.5,
        rect.height * 0.92,
        20,
        rect.width * 0.5,
        rect.height * 0.5,
        Math.max(rect.width, rect.height) * 0.85,
      );
      bgGrad.addColorStop(0, "rgba(251, 146, 60, 0.14)");
      bgGrad.addColorStop(0.45, "rgba(244, 114, 182, 0.08)");
      bgGrad.addColorStop(1, "rgba(5, 6, 10, 0)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      const next: RippleRing[] = [];
      for (const ring of ripplesRef.current) {
        ring.radius += ring.speed;
        const progress = ring.radius / ring.maxRadius;
        const currentAlpha = ring.alpha * (1 - progress) * (1 - progress * 0.35);

        if (currentAlpha > 0.008 && ring.radius < ring.maxRadius) {
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `${ring.hue}${currentAlpha.toFixed(3)})`;
          ctx.lineWidth = ring.lineWidth;
          ctx.stroke();

          // Soft secondary echo ring
          if (ring.radius > 22) {
            ctx.beginPath();
            ctx.arc(ring.x, ring.y, ring.radius - 16, 0, Math.PI * 2);
            ctx.strokeStyle = `${ring.hue}${(currentAlpha * 0.38).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.75, ring.lineWidth * 0.6);
            ctx.stroke();
          }
          next.push(ring);
        }
      }

      ripplesRef.current = next;
      if (next.length > 0 && canAnimate) {
        rafRef.current = window.requestAnimationFrame(render);
      } else {
        rafRef.current = null;
      }
    };

    drawFrame.current = () => {
      if (rafRef.current === null && canAnimate) {
        rafRef.current = window.requestAnimationFrame(render);
      }
    };

    if (canAnimate && ripplesRef.current.length > 0) {
      drawFrame.current();
    } else {
      render();
    }

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [canAnimate]);

  // Trigger a larger celebratory dusk ripple on form success
  useEffect(() => {
    if (successPulseCount <= prevPulseRef.current) return;
    prevPulseRef.current = successPulseCount;
    if (reducedMotion || !wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    ripplesRef.current.push({
      x: rect.width * 0.5,
      y: rect.height * 0.55,
      radius: 16,
      maxRadius: Math.max(rect.width, rect.height) * 0.85,
      alpha: 0.68,
      speed: 4.8,
      lineWidth: 2.5,
      hue: "rgba(251, 146, 60, ",
    });
    drawFrame.current();
  }, [successPulseCount, reducedMotion]);

  const spawnRippleAt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !canAnimate || !wrapperRef.current) return;
    // Ignore clicks inside form inputs/buttons so interactions stay crisp
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, button, a, label")) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    ripplesRef.current.push({
      x,
      y,
      radius: 10,
      maxRadius: Math.max(220, Math.min(rect.width, rect.height) * 0.65),
      alpha: 0.45,
      speed: 2.8,
      lineWidth: 1.5,
      hue: "rgba(244, 114, 182, ",
    });
    if (ripplesRef.current.length > 8) {
      ripplesRef.current.shift();
    }
    drawFrame.current();
  };

  return (
    <div
      ref={wrapperRef}
      onPointerDown={spawnRippleAt}
      className={className}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
