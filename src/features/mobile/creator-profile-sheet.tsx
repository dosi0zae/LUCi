"use client";

import { useEffect, useState } from "react";
import { ArrowLeftIcon } from "@/components/layout/app-icons";
import { withStats, type CourseStats } from "@/features/mobile/community";
import { useT } from "@/features/mobile/i18n/i18n-context";
import type { FeedTrip } from "@/features/mobile/mobile-data";
import { ProfileAvatar } from "@/features/mobile/my-badge";
import { TripFeedList } from "@/features/mobile/trip-feed-list";
import { cn } from "@/lib/utils";

// Someone's profile: their picture and name, follower numbers, a follow button, and their public courses.
// A person with an account (handle "u-…") is read from /api/profiles/<handle>; the sample courses' made-up authors
// have no account, so they show only their courses from the app (no numbers, no follow).

type ServerProfile = {
  handle: string;
  name: string;
  picture: string | null;
  followers: number;
  following: number;
  isFollowing: boolean;
  isMe: boolean;
  trips: FeedTrip[];
};

type CreatorProfileSheetProps = {
  authorHandle: string;
  authorName: string;
  trips: FeedTrip[];
  likedIds: Set<string>;
  savedIds: Set<string>;
  // The viewer is signed in with an account the server knows (follow works).
  canFollow: boolean;
  onFollowChanged?: (handle: string, isFollowing: boolean) => void;
  onClose: () => void;
  // Closed: slides away (see useExitPresence).
  leaving?: boolean;
  onOpenTrip: (trip: FeedTrip) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
};

export function CreatorProfileSheet({
  authorHandle,
  authorName,
  canFollow,
  likedIds,
  onClose,
  leaving = false,
  onFollowChanged,
  onOpenTrip,
  onToggleLike,
  onToggleSave,
  savedIds,
  trips,
}: CreatorProfileSheetProps) {
  const t = useT();
  const hasAccount = authorHandle.startsWith("u-");
  const [profile, setProfile] = useState<ServerProfile | null>(null);
  const [stats, setStats] = useState<Record<string, CourseStats>>({});
  const [isBusy, setIsBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAccount) {
      return;
    }
    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch(`/api/profiles/${authorHandle}`, { cache: "no-store", signal: controller.signal });
        const data = await response.json();
        if (response.ok && data?.profile) {
          setProfile(data.profile);
          setStats(data.stats ?? {});
        }
      } catch {
        // offline: the courses the app already knows still show
      }
    })();
    return () => controller.abort();
  }, [authorHandle, hasAccount]);

  async function toggleFollow() {
    if (!profile || isBusy) {
      return;
    }
    if (!canFollow) {
      setHint(t("followSignInHint"));
      return;
    }
    setIsBusy(true);
    const follow = !profile.isFollowing;
    try {
      const response = await fetch(follow ? "/api/follows" : `/api/follows?handle=${profile.handle}`, {
        method: follow ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: follow ? JSON.stringify({ handle: profile.handle }) : undefined,
      });
      const data = await response.json();
      if (response.ok) {
        setProfile((current) => (current ? { ...current, followers: data.followers, isFollowing: data.isFollowing } : current));
        onFollowChanged?.(profile.handle, data.isFollowing);
      }
    } catch {
      // the button stays as it was
    } finally {
      setIsBusy(false);
    }
  }

  const name = profile?.name ?? authorName;
  const shownTrips = profile ? profile.trips.map((trip) => withStats(trip, stats)) : trips;
  const totalLikes = shownTrips.reduce((sum, trip) => sum + trip.likes, 0);
  const counts = profile
    ? [
        { label: t("creatorMadeCourses"), value: shownTrips.length },
        { label: t("statFollowers"), value: profile.followers },
        { label: t("statFollowing"), value: profile.following },
      ]
    : [
        { label: t("creatorMadeCourses"), value: shownTrips.length },
        { label: t("creatorReceivedLikes"), value: totalLikes },
      ];

  return (
    <div className={cn("absolute inset-0 z-40 flex flex-col bg-background", leaving ? "detail-page-out" : "detail-page")}>
      <header className="flex items-center px-4 pb-3 [padding-top:calc(0.75rem+env(safe-area-inset-top))]">
        <button
          aria-label={t("backAria")}
          className="ios-glass grid h-11 w-11 place-items-center rounded-full text-muted-strong"
          onClick={onClose}
          type="button"
        >
          <ArrowLeftIcon className="h-[1.375rem] w-[1.375rem]" />
        </button>
      </header>

      <div className="app-scroll-area min-w-0 flex-1 overflow-y-auto px-5 pb-8 pt-1">
        <div className="flex items-center gap-3">
          {/* Before their profile has loaded, the picture their courses carry (else the person icon), never a letter. */}
          <span className="inline-flex shrink-0 rounded-full" data-creator-avatar>
            <ProfileAvatar
              className="h-16 w-16"
              iconClassName="h-8 w-8"
              picture={profile ? profile.picture : (shownTrips.find((trip) => trip.authorPicture)?.authorPicture ?? null)}
            />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-extrabold">{name}</h1>
            {!hasAccount && <p className="text-xs text-muted">@{authorHandle}</p>}
          </div>
          {profile && !profile.isMe && (
            <button
              aria-pressed={profile.isFollowing}
              className={cn(
                "h-10 shrink-0 rounded-full px-5 text-sm font-extrabold transition active:scale-95 disabled:opacity-60",
                profile.isFollowing ? "ios-btn text-muted-strong" : "bg-primary text-white hover:bg-primary-strong",
              )}
              disabled={isBusy}
              onClick={() => void toggleFollow()}
              type="button"
            >
              {profile.isFollowing ? t("followingButton") : t("followButton")}
            </button>
          )}
        </div>
        {hint && <p className="mt-3 text-sm font-semibold text-muted-strong">{hint}</p>}

        <div className={cn("mt-5 grid gap-3", counts.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
          {counts.map((count) => (
            <div className="ios-row px-2 py-3.5 text-center" key={count.label}>
              <p className="text-xl font-extrabold">{count.value.toLocaleString()}</p>
              <p className="mt-0.5 text-sm text-muted">{count.label}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 text-sm font-extrabold text-muted-strong">{t("creatorCoursesHeading", { name })}</h2>
        <div className="mt-2.5">
          <TripFeedList
            emptyLabel={t("creatorEmpty")}
            likedIds={likedIds}
            hideAuthorAvatar
            mode="explore"
            onOpenTrip={onOpenTrip}
            onToggleLike={onToggleLike}
            onToggleSave={onToggleSave}
            savedIds={savedIds}
            trips={shownTrips}
          />
        </div>
      </div>
    </div>
  );
}
