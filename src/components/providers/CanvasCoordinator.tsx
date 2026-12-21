"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type ActiveCanvas = "none" | "particles" | "ripple";

interface CanvasCoordinatorValue {
  activeCanvas: ActiveCanvas;
  requestCanvas: (name: "particles" | "ripple", visible: boolean) => void;
}

const CanvasCoordinatorContext = createContext<CanvasCoordinatorValue | null>(null);

/**
 * Guarantees the 3D particle showpiece and the Contact pond ripple
 * NEVER run simultaneously (per performance budget in section 7).
 */
export function CanvasCoordinatorProvider({ children }: { children: React.ReactNode }) {
  const [visibility, setVisibility] = useState<{ particles: boolean; ripple: boolean }>({
    particles: false,
    ripple: false,
  });

  const requestCanvas = useCallback((name: "particles" | "ripple", visible: boolean) => {
    setVisibility((prev) => {
      if (prev[name] === visible) return prev;
      return { ...prev, [name]: visible };
    });
  }, []);

  const activeCanvas: ActiveCanvas = useMemo(() => {
    // Prefer pond ripple when user reaches Contact; otherwise particle field when Hero is visible.
    if (visibility.ripple) return "ripple";
    if (visibility.particles) return "particles";
    return "none";
  }, [visibility]);

  const value = useMemo(
    () => ({ activeCanvas, requestCanvas }),
    [activeCanvas, requestCanvas],
  );

  return (
    <CanvasCoordinatorContext.Provider value={value}>
      {children}
    </CanvasCoordinatorContext.Provider>
  );
}

export function useCanvasCoordinator() {
  const ctx = useContext(CanvasCoordinatorContext);
  if (!ctx) {
    throw new Error("useCanvasCoordinator must be used inside CanvasCoordinatorProvider");
  }
  return ctx;
}
