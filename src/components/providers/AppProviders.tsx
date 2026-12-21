"use client";

import { MotionConfig } from "motion/react";
import { CanvasCoordinatorProvider } from "@/components/providers/CanvasCoordinator";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { TransitionProvider } from "@/components/providers/TransitionProvider";
import { LiquidGlassFilterDefs } from "@/components/ui/LiquidGlass";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CanvasCoordinatorProvider>
        <SmoothScrollProvider>
          <TransitionProvider>
            <LiquidGlassFilterDefs />
            {children}
          </TransitionProvider>
        </SmoothScrollProvider>
      </CanvasCoordinatorProvider>
    </MotionConfig>
  );
}
