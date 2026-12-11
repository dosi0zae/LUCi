"use client";

import { useCallback, useEffect, useState } from "react";

// Notifications (Mobile Phase DL): read from the server (/api/me/notifications), grouped for the screen, filtered by the
// kinds the person keeps on (a device setting, in 설정).

export type NotificationKind = "follow" | "like" | "save" | "comment" | "reply";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  actor: { handle: string; name: string; picture: string | null };
  courseId?: string;
  courseTitle?: string;
  commentId?: string;
  body?: string;
  createdAt: string;
};

// The screen's categories, and the settings toggles: 팔로우, 반응 (likes and saves), 댓글 (comments and replies).
export type NotificationCategory = "follow" | "reaction" | "comment";
export const NOTIFICATION_CATEGORIES: NotificationCategory[] = ["follow", "reaction", "comment"];

export function categoryOf(kind: NotificationKind): NotificationCategory {
  return kind === "follow" ? "follow" : kind === "like" || kind === "save" ? "reaction" : "comment";
}

export type NotificationPrefs = Record<NotificationCategory, boolean>;
const PREFS_KEY = "tripchain:notifyPrefs";
const ALL_ON: NotificationPrefs = { follow: true, reaction: true, comment: true };

export function readNotificationPrefs(): NotificationPrefs {
  try {
    const raw = JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? "null");
    return raw && typeof raw === "object" ? { ...ALL_ON, ...raw } : ALL_ON;
  } catch {
    return ALL_ON;
  }
}

export function writeNotificationPrefs(prefs: NotificationPrefs) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new Event("tripchain:notifyPrefs"));
  } catch {
    // private mode: the change lasts until reload
  }
}

// One row on the screen: several likes (or saves) of one course on the same day become one row ("A님 외 2명"), and so do
// the day's new followers. Comments and replies stay one row each.
export type NotificationGroup = {
  key: string;
  kind: NotificationKind;
  actors: AppNotification["actor"][];
  courseId?: string;
  courseTitle?: string;
  commentId?: string;
  body?: string;
  createdAt: string; // the newest in the group
  unread: boolean;
};

export type NotificationSection = "today" | "week" | "earlier";

export function sectionOf(createdAt: string, now = Date.now()): NotificationSection {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const time = Date.parse(createdAt);
  if (time >= startOfToday.getTime()) return "today";
  if (time >= startOfToday.getTime() - 6 * 86_400_000) return "week";
  return "earlier";
}

function dayKey(createdAt: string) {
  const date = new Date(createdAt);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function groupNotifications(items: AppNotification[], seenAt: string | null): NotificationGroup[] {
  const seen = seenAt ? Date.parse(seenAt) : 0;
  const groups: NotificationGroup[] = [];
  const byKey = new Map<string, NotificationGroup>();
  for (const item of items) {
    const unread = Date.parse(item.createdAt) > seen;
    const mergeable = item.kind === "like" || item.kind === "save" || item.kind === "follow";
    const key = mergeable ? `${item.kind}:${item.courseId ?? ""}:${dayKey(item.createdAt)}` : item.id;
    const existing = mergeable ? byKey.get(key) : undefined;
    if (existing) {
      if (!existing.actors.some((actor) => actor.handle === item.actor.handle)) existing.actors.push(item.actor);
      existing.unread = existing.unread || unread;
      continue;
    }
    const group: NotificationGroup = {
      key,
      kind: item.kind,
      actors: [item.actor],
      courseId: item.courseId,
      courseTitle: item.courseTitle,
      commentId: item.commentId,
      body: item.body,
      createdAt: item.createdAt,
      unread,
    };
    groups.push(group);
    byKey.set(key, group);
  }
  return groups;
}

const REFRESH_MS = 120_000;

// The signed-in person's notifications: loaded on start, every two minutes while the app is open, and when it comes back
// to the front. `unread` counts what is newer than the last time the screen was opened (only the kinds kept on).
export function useNotifications(linked: boolean) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [seenAt, setSeenAt] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [prefs, setPrefs] = useState<NotificationPrefs>(ALL_ON);

  const refresh = useCallback(async () => {
    if (!linked) return;
    try {
      const response = await fetch("/api/me/notifications", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { items: AppNotification[]; seenAt: string | null };
      setItems(Array.isArray(data.items) ? data.items : []);
      setSeenAt(data.seenAt ?? null);
      setLoaded(true);
    } catch {
      // offline: keep what we have
    }
  }, [linked]);

  useEffect(() => {
    const sync = () => setPrefs(readNotificationPrefs());
    sync();
    window.addEventListener("tripchain:notifyPrefs", sync);
    return () => window.removeEventListener("tripchain:notifyPrefs", sync);
  }, []);

  useEffect(() => {
    if (!linked) return;
    const first = window.setTimeout(() => void refresh(), 0);
    const timer = window.setInterval(() => void refresh(), REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [linked, refresh]);

  const shown = linked ? items.filter((item) => prefs[categoryOf(item.kind)]) : [];
  const seen = seenAt ? Date.parse(seenAt) : 0;
  const unread = shown.filter((item) => Date.parse(item.createdAt) > seen).length;

  // Opening the screen: everything up to now is read. The dot goes at once; the server is told in the background.
  const markSeen = useCallback(() => {
    if (!linked) return;
    setSeenAt(new Date().toISOString());
    void fetch("/api/me/notifications", { method: "POST" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { seenAt?: string } | null) => {
        if (data?.seenAt) setSeenAt(data.seenAt);
      })
      .catch(() => {});
  }, [linked]);

  return { items: shown, seenAt, unread, loaded, refresh, markSeen };
}
