// What the person is looking at, kept in sessionStorage so a refresh (pull-to-refresh on a phone, F5) comes back to the
// same screen instead of the first one. sessionStorage belongs to this tab only and is cleared when the tab closes, so a
// new visit still starts on the first screen. Liked / saved / own courses live in localStorage (tripchain:profile) anyway.

const VIEW_KEY = "tripchain:view";
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

export type ViewSnapshot = {
  savedAt: number;
  activeTab: "home" | "explore" | "profile";
  openTripId: string | null;
  isMapOpen: boolean;
  exploreSort: "all" | "weekly" | "live" | "following";
  exploreQuery: string;
  course: {
    submittedPrompt: string;
    chainIds: string[];
    pinnedIds: string[];
    recommendReason: string | null;
    courseTitle: { title: string; prompt: string } | null;
    isAiCourse: boolean;
    usedAI: boolean;
    courseNotices: string[];
    radiusKm: number;
    courseAnchor: { lat: number; lng: number } | null;
    courseAreaFilter: string | null;
  } | null;
};

export function writeView(view: Omit<ViewSnapshot, "savedAt">) {
  try {
    window.sessionStorage.setItem(VIEW_KEY, JSON.stringify({ ...view, savedAt: Date.now() }));
  } catch {
    // storage full or blocked: a refresh simply starts over
  }
}

export function readView(): ViewSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(VIEW_KEY);
    if (!raw) {
      return null;
    }
    const view = JSON.parse(raw) as ViewSnapshot;
    if (!view || typeof view !== "object" || Date.now() - Number(view.savedAt) > MAX_AGE_MS) {
      return null;
    }
    if (!["home", "explore", "profile"].includes(view.activeTab)) {
      return null;
    }
    if (view.course && (!Array.isArray(view.course.chainIds) || typeof view.course.submittedPrompt !== "string")) {
      view.course = null;
    }
    return view;
  } catch {
    return null;
  }
}

export function clearView() {
  try {
    window.sessionStorage.removeItem(VIEW_KEY);
  } catch {
    // nothing to clear
  }
}
