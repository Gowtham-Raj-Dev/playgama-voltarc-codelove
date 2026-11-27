"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Respects system prefers-reduced-motion across all Framer Motion animations. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
