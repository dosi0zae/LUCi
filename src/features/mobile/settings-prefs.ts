import type { TripVisibility } from "@/features/mobile/mobile-data";

// Small device-only preferences set in 설정 (not part of the profile copy that syncs to the account).

const DEFAULT_VISIBILITY_KEY = "tripchain:defaultVisibility";

// What the publish sheet picks first for a new course ("전체 공개" unless the person chose otherwise).
export function readDefaultVisibility(): TripVisibility {
  try {
    const value = window.localStorage.getItem(DEFAULT_VISIBILITY_KEY);
    if (value === "public" || value === "link" || value === "private") return value;
  } catch {
    // storage may be blocked
  }
  return "public";
}

export function writeDefaultVisibility(value: TripVisibility) {
  try {
    window.localStorage.setItem(DEFAULT_VISIBILITY_KEY, value);
  } catch {
    // storage may be blocked
  }
}

// Shown in 설정 › 정보.
export const APP_VERSION = "0.1.0";
