"use client";

import { Fragment, useState } from "react";
import { BookmarkIcon, CommentIcon, HeartIcon, MoreIcon } from "@/components/layout/app-icons";
import { MyBadge, ProfileAvatar, SampleBadge, hasAuthorAvatar } from "@/features/mobile/my-badge";
import { PopOnActive, RollingNumber } from "@/features/mobile/motion";
import { PlacePhoto } from "@/features/mobile/place-photo";
import { getTripCoverPlace, localizePlace, localizeTrip, type FeedTrip, type TripVisibility } from "@/features/mobile/mobile-data";
import { VisibilityMenuItems } from "@/features/mobile/visibility-menu";
import { CourseDuelCard, DUEL_SLOTS, useDuelPairs } from "@/features/mobile/course-duel-card";
import { useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import { cn } from "@/lib/utils";

type TripFeedListProps = {
  trips: FeedTrip[];
  mode: "explore" | "ranking";
  likedIds: Set<string>;
  savedIds: Set<string>;
  // The card's on-screen rectangle comes along so the course screen can grow out of it.
  onOpenTrip: (trip: FeedTrip, origin?: DOMRect, photo?: DOMRect) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  emptyLabel: string;
  // On someone's own profile every card is theirs: no picture on each.
  hideAuthorAvatar?: boolean;
  // Given: your own courses get a ⋯ menu on their card to change who can see them.
  onSetVisibility?: (id: string, visibility: TripVisibility) => void;
  // Given: "둘 중 어디?" cards are mixed into the list (course-duel-card.tsx).
  showDuels?: boolean;
};

export function TripFeedList({
  emptyLabel,
  hideAuthorAvatar = false,
  likedIds,
  mode,
  onOpenTrip,
  onToggleLike,
  onSetVisibility,
  onToggleSave,
  savedIds,
  showDuels = false,
  trips,
}: TripFeedListProps) {
  const t = useT();
  const { locale } = useLocale();
  // The card whose ⋯ menu is open (one at a time).
  const [menuTripId, setMenuTripId] = useState<string | null>(null);
  // The card's menu opens upward from its action row, or downward when the row is near the top of the screen (upward
  // it would slide under the list's sticky tabs).
  const [menuOpensUp, setMenuOpensUp] = useState(true);
  const duelPairs = useDuelPairs(trips, showDuels);

  if (trips.length === 0) {
    return (
      <p className="ios-row break-keep p-6 text-center text-[0.9375rem] text-muted text-balance">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {trips.map((trip, index) => {
        const isLiked = likedIds.has(trip.id);
        const isSaved = savedIds.has(trip.id);
        const rawCoverPlace = getTripCoverPlace(trip);
        const coverPlace = rawCoverPlace ? localizePlace(rawCoverPlace, locale) : undefined;
        const localizedTrip = localizeTrip(trip, locale);

        const duelPair = duelPairs[DUEL_SLOTS.indexOf(index)];

        return (
          <Fragment key={trip.id}>
          <article
            // The card with its menu open sits above its neighbours, so the menu is not covered by the next card.
            className={cn("ios-row relative min-w-0 p-4", menuTripId === trip.id ? "z-30" : "z-auto")}
            data-trip-id={trip.id}
          >
            {/* Pinned to the card's top-right, with the same inset as the content's left edge. */}
            {(trip.isMine || trip.isSample || (!hideAuthorAvatar && hasAuthorAvatar(trip))) && (
              <span className="pointer-events-none absolute right-4 top-[1.125rem]">
                {trip.isMine ? <MyBadge /> : trip.isSample ? <SampleBadge /> : <ProfileAvatar label={trip.authorName} picture={trip.authorPicture ?? null} />}
              </span>
            )}
            <button
              className="block w-full text-left"
              onClick={(event) => {
                const card = event.currentTarget.closest("article");
                onOpenTrip(trip, card?.getBoundingClientRect(), card?.querySelector("[data-trip-cover] img")?.getBoundingClientRect());
              }}
              type="button"
            >
              <div className="flex items-start gap-3">
                {coverPlace && (
                  <span className="relative shrink-0" data-trip-cover>
                    {trip.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt="" className="block h-24 w-24 shrink-0 rounded-2xl bg-surface-muted object-cover" src={trip.coverImage} />
                    ) : (
                      <PlacePhoto className="h-24 w-24 rounded-2xl" place={coverPlace} />
                    )}
                    {mode === "ranking" && (
                      <span
                        className={cn(
                          "absolute -bottom-1 -left-1 grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold text-white ring-2 ring-background",
                          index === 0 ? "bg-primary" : "bg-muted",
                        )}
                      >
                        {index + 1}
                      </span>
                    )}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex h-7 items-center">
                    {coverPlace && (
                      <span className="text-sm font-semibold text-muted-strong">{coverPlace.area}</span>
                    )}
                  </div>
                  <h3 className="mt-1.5 line-clamp-2 break-keep text-[1.1875rem] font-extrabold leading-snug text-balance">{localizedTrip.title}</h3>
                  <p className="mt-1 truncate text-sm text-muted">
                    {trip.authorName} · {t("placesCount", { count: trip.placeIds.length })}
                  </p>
                </div>
              </div>
            </button>

            <div className="mt-3.5 flex items-center gap-4 text-sm font-semibold text-muted-strong">
              <button
                className={cn("flex items-center gap-1", isLiked && "text-primary")}
                onClick={() => onToggleLike(trip.id)}
                type="button"
              >
                <PopOnActive active={isLiked}>
                  <HeartIcon className="h-4 w-4" />
                </PopOnActive>
                <RollingNumber value={(trip.likes + (isLiked ? 1 : 0)).toLocaleString()} />
              </button>
              <span className="flex items-center gap-1">
                <CommentIcon className="h-4 w-4" />
                {trip.comments.toLocaleString()}
              </span>
              <button
                className={cn("ml-auto flex items-center gap-1", isSaved && "text-primary")}
                onClick={() => onToggleSave(trip.id)}
                type="button"
              >
                <PopOnActive active={isSaved}>
                  <BookmarkIcon className="h-4 w-4" />
                </PopOnActive>
                <RollingNumber value={(trip.saved + (isSaved ? 1 : 0)).toLocaleString()} />
              </button>
              {trip.isMine && onSetVisibility && (
                <div className="relative -my-1.5 -mr-1.5">
                  <button
                    aria-expanded={menuTripId === trip.id}
                    aria-label={t("moreOptionsAria")}
                    className="grid h-8 w-8 place-items-center rounded-full text-muted-strong transition active:bg-black/5"
                    onClick={(event) => {
                      setMenuOpensUp(event.currentTarget.getBoundingClientRect().top > 320);
                      setMenuTripId((open) => (open === trip.id ? null : trip.id));
                    }}
                    type="button"
                  >
                    <MoreIcon className="h-4 w-4" />
                  </button>
                  {menuTripId === trip.id && (
                    <>
                      <button
                        aria-hidden="true"
                        className="fixed inset-0 z-10 cursor-default"
                        onClick={() => setMenuTripId(null)}
                        tabIndex={-1}
                        type="button"
                      />
                      <div className={cn("action-menu absolute right-0 z-20 w-64 overflow-hidden p-2", menuOpensUp ? "bottom-10" : "top-10")}>
                        <VisibilityMenuItems
                          defaultOpen
                          onChoose={(visibility) => onSetVisibility(trip.id, visibility)}
                          onDone={() => setMenuTripId(null)}
                          value={trip.visibility}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </article>
          {duelPair && <CourseDuelCard onOpenTrip={(picked) => onOpenTrip(picked)} pair={duelPair} />}
          </Fragment>
        );
      })}
    </div>
  );
}
