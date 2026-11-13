"use client";

import { useIsClient, useMediaQuery } from "usehooks-ts";

/**
 * How the problem page is laid out.
 * - phone   (< 768px):  read-only problem view, no editor.
 * - tablet  (768–1023): Problem / Code tabs, each full height.
 * - desktop (>= 1024):  side-by-side resizable IDE.
 */
export type LayoutMode = "phone" | "tablet" | "desktop";

/** Returns null until mounted, so server and first client render match. */
export function useLayoutMode(): LayoutMode | null {
  const isClient = useIsClient();
  const isTabletUp = useMediaQuery("(min-width: 768px)");
  const isDesktopUp = useMediaQuery("(min-width: 1024px)");

  if (!isClient) return null;
  if (isDesktopUp) return "desktop";
  if (isTabletUp) return "tablet";
  return "phone";
}
