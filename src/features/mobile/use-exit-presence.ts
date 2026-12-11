"use client";

import { useEffect, useState } from "react";

// Keeps a screen on stage for a moment after it is closed, so its exit animation can play. However it closes (its own
// Back button, the phone's back, or opening something else), `shown` holds the last value for `ms` with `leaving` true,
// then turns null. Opening again while it is leaving brings it straight back.
export function useExitPresence<T>(value: T | null, ms = 240): { shown: T | null; leaving: boolean } {
  const [shown, setShown] = useState<T | null>(value);
  const [leaving, setLeaving] = useState(false);
  // Adjusted while rendering (React's pattern for state that follows a prop), so the first frame is already right.
  if (value !== null && (value !== shown || leaving)) {
    setShown(value);
    setLeaving(false);
  } else if (value === null && shown !== null && !leaving) {
    setLeaving(true);
  }
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => {
      setShown(null);
      setLeaving(false);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [leaving, ms]);
  return { shown, leaving };
}
