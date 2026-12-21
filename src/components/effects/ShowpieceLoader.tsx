"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useCanvasCoordinator } from "@/components/providers/CanvasCoordinator";
import { detectWebGLCapability, usePrefersReducedMotion } from "@/lib/reduced-motion";

const ParticleShowpiece = dynamic(
  () => import("@/components/effects/ParticleShowpiece"),
  { ssr: false },
);

class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  override state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  override render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function StaticOrbFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[2rem]"
    >
      <div className="h-72 w-72 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(34,211,238,0.42),rgba(139,92,246,0.34)_48%,transparent_72%)] blur-2xl sm:h-96 sm:w-96" />
      <div className="absolute h-48 w-48 rounded-full border border-white/15 bg-gradient-to-br from-[#8B5CF6]/20 via-transparent to-[#22D3EE]/20 backdrop-blur-sm sm:h-64 sm:w-64" />
    </div>
  );
}

/**
 * Lazily mounts the single 3D R3F particle scene after main content renders.
 * - Falls back to a calm static gradient orb when WebGL is unavailable, device is weak,
 *   or prefers-reduced-motion is enabled.
 * - Pauses rendering when off screen, tab hidden, or when Contact PondRipple is active.
 */
export function ShowpieceLoader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { activeCanvas, requestCanvas } = useCanvasCoordinator();

  const [readyToMount, setReadyToMount] = useState(false);
  const [webglOk, setWebglOk] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    // Defer 3D capability check & initialization so SSR text/LCP finishes first
    const mount = () => {
      setWebglOk(detectWebGLCapability());
      setReadyToMount(true);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: IdleRequestCallback, opts?: IdleRequestOptions) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function" && typeof win.cancelIdleCallback === "function") {
      const idleId = win.requestIdleCallback(mount, { timeout: 600 });
      return () => win.cancelIdleCallback?.(idleId);
    }
    const timer = globalThis.setTimeout(mount, 260);
    return () => globalThis.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 },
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
    const wantsParticles = inView && tabVisible && webglOk && !reducedMotion;
    requestCanvas("particles", wantsParticles);
    return () => requestCanvas("particles", false);
  }, [inView, tabVisible, webglOk, reducedMotion, requestCanvas]);

  const shouldRenderCanvas = readyToMount && webglOk && !reducedMotion;
  const isActivelyAnimating =
    shouldRenderCanvas && inView && tabVisible && activeCanvas === "particles";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative h-[320px] w-full sm:h-[420px] lg:h-[520px]"
    >
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.16),transparent_68%)]" />
      {shouldRenderCanvas ? (
        <SceneErrorBoundary fallback={<StaticOrbFallback />}>
          <ParticleShowpiece isActive={isActivelyAnimating} />
        </SceneErrorBoundary>
      ) : (
        <StaticOrbFallback />
      )}
    </div>
  );
}
