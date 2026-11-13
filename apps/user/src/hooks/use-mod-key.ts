"use client";

import { useIsClient } from "usehooks-ts";

export function useModKey(): "⌘" | "Ctrl" {
  const isClient = useIsClient();
  if (!isClient) return "Ctrl";
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘" : "Ctrl";
}
