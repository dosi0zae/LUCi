"use client";

import { useCallback, useEffect, useState } from "react";
import type { FeedTrip, TripComment } from "@/features/mobile/mobile-data";

// The shared side of the explore feed: other people's public courses, the real like / save / comment
// numbers for every course, and course comments, all from the database through /api/feed and
// /api/comments. When the database is not available (`enabled` false) the app works on the device
// alone, as before.

export type CourseStats = { likes: number; saves: number; comments: number; weekly: number };

type Feed = { enabled: boolean; trips: FeedTrip[]; stats: Record<string, CourseStats>; followingHandles: string[] };

const EMPTY_FEED: Feed = { enabled: false, trips: [], stats: {}, followingHandles: [] };

// Real numbers on a course. Likes and saves from the server leave out the viewer's own: the list adds
// those from the device (`likes + (isLiked ? 1 : 0)`), so a tap shows at once.
export function withStats(trip: FeedTrip, stats: Record<string, CourseStats>): FeedTrip {
  const entry = stats[trip.id];
  return {
    ...trip,
    likes: entry?.likes ?? 0,
    saved: entry?.saves ?? 0,
    comments: entry?.comments ?? 0,
    rankScore: entry?.weekly ?? 0,
  };
}

export function useCommunity({ linked, refreshKey }: { linked: boolean; refreshKey: unknown }) {
  const [feed, setFeed] = useState<Feed>(EMPTY_FEED);
  const [comments, setComments] = useState<Record<string, TripComment[]>>({});

  // Read again when the account link changes (the viewer's own likes are left out of the numbers)
  // and each time the explore screen opens.
  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch("/api/feed", { cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (data && typeof data === "object" && data.enabled) {
          setFeed({
            enabled: true,
            trips: Array.isArray(data.trips) ? data.trips : [],
            stats: data.stats ?? {},
            followingHandles: Array.isArray(data.followingHandles) ? data.followingHandles : [],
          });
        }
      } catch {
        // offline or no database: keep what we have
      }
    })();
    return () => controller.abort();
  }, [linked, refreshKey]);

  const setCourseComments = useCallback((courseId: string, list: TripComment[]) => {
    setComments((current) => ({ ...current, [courseId]: list }));
    setFeed((current) => {
      const entry = current.stats[courseId] ?? { likes: 0, saves: 0, comments: 0, weekly: 0 };
      return { ...current, stats: { ...current.stats, [courseId]: { ...entry, comments: list.length } } };
    });
  }, []);

  const loadComments = useCallback(
    async (courseId: string) => {
      try {
        const response = await fetch(`/api/comments?courseId=${encodeURIComponent(courseId)}`, { cache: "no-store" });
        const data = await response.json();
        if (response.ok && Array.isArray(data.comments)) {
          setCourseComments(courseId, data.comments);
        }
      } catch {
        // keep the last list
      }
    },
    [setCourseComments],
  );

  const postComment = useCallback(
    async (courseId: string, text: string): Promise<boolean> => {
      try {
        const response = await fetch("/api/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId, text }),
        });
        const data = await response.json();
        if (response.ok && Array.isArray(data.comments)) {
          setCourseComments(courseId, data.comments);
          return true;
        }
      } catch {
        // fall through
      }
      return false;
    },
    [setCourseComments],
  );

  const deleteComment = useCallback(
    async (courseId: string, commentId: string) => {
      try {
        const response = await fetch(`/api/comments?id=${encodeURIComponent(commentId)}`, { method: "DELETE" });
        const data = await response.json();
        if (response.ok && Array.isArray(data.comments)) {
          setCourseComments(courseId, data.comments);
        }
      } catch {
        // keep the list as it is
      }
    },
    [setCourseComments],
  );

  // A follow or unfollow made on a profile screen shows in the "팔로잉" filter at once.
  const setFollowing = useCallback((handle: string, isFollowing: boolean) => {
    setFeed((current) => ({
      ...current,
      followingHandles: isFollowing
        ? [...new Set([...current.followingHandles, handle])]
        : current.followingHandles.filter((entry) => entry !== handle),
    }));
  }, []);

  return { ...feed, comments, loadComments, postComment, deleteComment, setFollowing };
}
