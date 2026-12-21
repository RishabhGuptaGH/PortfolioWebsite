"use client";

import { useCallback, useSyncExternalStore } from "react";

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  }, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export function useIsFinePointer(): boolean {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

export function useIsDesktopWidth(minWidthPx = 1024): boolean {
  return useMediaQuery(`(min-width: ${minWidthPx}px)`);
}

function subscribeNever() {
  return () => {};
}

function getSvgRefractionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  // Use frosted blur on phones/touch devices; SVG backdrop refraction only on Chromium desktop
  const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isWide = window.matchMedia("(min-width: 768px)").matches;
  const ua = navigator.userAgent;
  const isChromium =
    /Chrome\/|Edg\/|Chromium\//.test(ua) &&
    !/Firefox\/|FxiOS\/|CriOS\/|EdgiOS\//.test(ua);
  const supportsBackdrop =
    typeof CSS !== "undefined" &&
    (CSS.supports("backdrop-filter", "blur(1px)") ||
      CSS.supports("-webkit-backdrop-filter", "blur(1px)"));
  return isFine && isWide && isChromium && supportsBackdrop;
}

export function useCanUseSvgRefraction(): boolean {
  return useSyncExternalStore(subscribeNever, getSvgRefractionSnapshot, () => false);
}

export function detectWebGLCapability(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) {
      return false;
    }
    if (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 2) {
      return false;
    }
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return false;
    return true;
  } catch {
    return false;
  }
}
