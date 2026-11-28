"use client";

import { useEffect } from "react";

/** Wakes the Python model function so the first prediction isn't slow. */
export function WarmUp() {
  useEffect(() => {
    fetch("/api/health").catch(() => {});
  }, []);
  return null;
}
