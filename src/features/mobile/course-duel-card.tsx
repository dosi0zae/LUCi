"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckIcon } from "@/components/layout/app-icons";
import { useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import { getTripCoverPlace, localizePlace, localizeTrip, type FeedTrip } from "@/features/mobile/mobile-data";
import { PlacePhoto } from "@/features/mobile/place-photo";
import { cn } from "@/lib/utils";

// "둘 중 어디?": a card in the explore feed with two courses side by side. One tap picks one, and the card turns into the
// result (how everyone picked, as a share bar under each). It sits in the list like any other card, so it can simply be
// scrolled past. Pairs already answered on this device are not offered again. Votes go to /api/duels, which also logs them
// as choices for ranking.

const VOTED_KEY = "tripchain:duels";
const DEVICE_KEY = "tripchain:deviceId";
// The feed positions after which a duel card may appear (at most one per position, so two in a long list).
export const DUEL_SLOTS = [5, 13];

type Voted = Record<string, string>;

function readVoted(): Voted {
  try {
    return JSON.parse(window.localStorage.getItem(VOTED_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function deviceId(): string {
  try {
    let id = window.localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = `d-${crypto.randomUUID()}`;
      window.localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
}

function pairKey(a: string, b: string) {
  return [a, b].sort().join("|");
}

// Today's pairs: courses in the same district first (a real "which one?"), then any two; shuffled by the date so the
// card changes from day to day but stays put within one. Own courses and answered pairs are left out.
export function pickDuelPairs(trips: FeedTrip[], voted: Voted, count: number): [FeedTrip, FeedTrip][] {
  const pool = trips.filter((trip) => !trip.isMine && /^(mine-\d+|seed-\d+)$/.test(trip.id));
  const day = Math.floor(Date.now() / 86_400_000);
  const seeded = (text: string) => {
    let hash = day;
    for (const char of text) {
      hash = (hash * 31 + char.charCodeAt(0)) | 0;
    }
    return hash;
  };
  const byArea = new Map<string, FeedTrip[]>();
  for (const trip of pool) {
    const area = getTripCoverPlace(trip)?.area ?? "";
    byArea.set(area, [...(byArea.get(area) ?? []), trip]);
  }
  const candidates: { pair: [FeedTrip, FeedTrip]; score: number }[] = [];
  for (let i = 0; i < pool.length; i += 1) {
    for (let j = i + 1; j < pool.length; j += 1) {
      const a = pool[i];
      const b = pool[j];
      // Two cards with the same picture would be no real choice.
      const coverA = a.coverImage ?? getTripCoverPlace(a)?.id;
      const coverB = b.coverImage ?? getTripCoverPlace(b)?.id;
      if (voted[pairKey(a.id, b.id)] || coverA === coverB) {
        continue;
      }
      const sameArea = (getTripCoverPlace(a)?.area ?? "") === (getTripCoverPlace(b)?.area ?? "");
      candidates.push({ pair: [a, b], score: (sameArea ? 1 << 30 : 0) + (seeded(a.id + b.id) & 0xfffffff) });
    }
  }
  candidates.sort((x, y) => y.score - x.score);
  // No course appears in two cards at once.
  const used = new Set<string>();
  const pairs: [FeedTrip, FeedTrip][] = [];
  for (const { pair } of candidates) {
    if (pairs.length >= count) {
      break;
    }
    if (used.has(pair[0].id) || used.has(pair[1].id)) {
      continue;
    }
    used.add(pair[0].id);
    used.add(pair[1].id);
    pairs.push(pair);
  }
  return pairs;
}

// The pairs for this feed, fixed when the list first shows (answering one does not reshuffle the rest).
export function useDuelPairs(trips: FeedTrip[], enabled: boolean): [FeedTrip, FeedTrip][] {
  const [voted, setVoted] = useState<Voted | null>(null);
  useEffect(() => {
    // localStorage is only there after mount; reading it then keeps the server and first client render identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVoted(readVoted());
  }, []);
  const idsKey = trips.map((trip) => trip.id).join(",");
  return useMemo(
    () => (enabled && voted ? pickDuelPairs(trips, voted, DUEL_SLOTS.length) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, voted, idsKey],
  );
}

type CourseDuelCardProps = {
  pair: [FeedTrip, FeedTrip];
  onOpenTrip: (trip: FeedTrip) => void;
};

export function CourseDuelCard({ onOpenTrip, pair }: CourseDuelCardProps) {
  const t = useT();
  const { locale } = useLocale();
  const [picked, setPicked] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [a, b] = pair;
  const areaA = getTripCoverPlace(a)?.area;
  const sameArea = Boolean(areaA) && areaA === getTripCoverPlace(b)?.area;
  const total = counts ? (counts[a.id] ?? 0) + (counts[b.id] ?? 0) : 0;

  function remember(next: string | null) {
    try {
      const voted = readVoted();
      const key = pairKey(a.id, b.id);
      if (next) {
        voted[key] = next;
      } else {
        delete voted[key];
      }
      window.localStorage.setItem(VOTED_KEY, JSON.stringify(voted));
    } catch {
      // Without storage the pair may come back another day; the vote itself still counts.
    }
  }

  // A tap on the picked course takes the vote back; a tap on the other one moves the vote there.
  function vote(trip: FeedTrip) {
    const next = picked === trip.id ? null : trip.id;
    setPicked(next);
    remember(next);
    if (!next) {
      setCounts(null);
    }
    void fetch("/api/duels", {
      method: next ? "POST" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a: a.id, b: b.id, pick: next, device: deviceId() }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { counts?: Record<string, number> } | null) => {
        if (next && data?.counts) {
          setCounts(data.counts);
        }
      })
      .catch(() => {});
  }

  return (
    <article className="ios-row ios-row-duel min-w-0 p-4" data-duel-card>
      <p className="text-sm font-bold text-primary">{t("duelLabel")}</p>
      <h3 className="mt-1 break-keep text-[1.1875rem] font-extrabold leading-snug">
        {sameArea ? t("duelTitleArea", { area: areaA ?? "" }) : t("duelTitle")}
      </h3>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {pair.map((trip) => {
          const cover = getTripCoverPlace(trip);
          const localizedCover = cover ? localizePlace(cover, locale) : undefined;
          const isPicked = picked === trip.id;
          const share = total > 0 ? Math.round(((counts?.[trip.id] ?? 0) / total) * 100) : null;
          return (
            <div className="min-w-0" key={trip.id}>
              <button aria-pressed={isPicked} className="group block w-full text-left" onClick={() => vote(trip)} type="button">
                <span
                  className={cn(
                    "relative block aspect-[4/3] overflow-hidden rounded-2xl bg-surface-muted transition-[box-shadow,opacity] duration-300",
                    isPicked ? "ring-[3px] ring-primary" : picked ? "opacity-70" : "group-active:scale-[0.98]",
                  )}
                >
                  {trip.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="" className="h-full w-full object-cover" src={trip.coverImage} />
                  ) : localizedCover ? (
                    <PlacePhoto className="h-full w-full" place={localizedCover} />
                  ) : null}
                  {isPicked && (
                    <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-primary text-white shadow">
                      <CheckIcon className="h-4 w-4" />
                    </span>
                  )}
                </span>
                <span className="mt-2 line-clamp-2 break-keep text-[0.9375rem] font-bold leading-snug">
                  {localizeTrip(trip, locale).title}
                </span>
                {picked && (
                  <span className="mt-2 flex items-center gap-2">
                    <span className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-muted">
                      <span
                        className={cn("block h-full rounded-full transition-[width] duration-700", isPicked ? "bg-primary" : "bg-muted")}
                        style={{ width: `${share ?? (isPicked ? 100 : 0)}%` }}
                      />
                    </span>
                    <span className={cn("w-9 shrink-0 text-right text-sm font-extrabold", isPicked ? "text-primary" : "text-muted-strong")}>
                      {share === null ? "" : `${share}%`}
                    </span>
                  </span>
                )}
              </button>
              {/* Opening the course is its own small link, so the picture stays the vote. */}
              <button className="mt-1.5 py-1 text-left" onClick={() => onOpenTrip(trip)} type="button">
                <span className="text-xs font-bold text-muted-strong">{t("duelOpenCourse")}</span>
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs font-semibold text-muted">
        {picked ? (total > 0 ? `${t("duelVotes", { count: total })} · ${t("duelChangeHint")}` : t("duelChangeHint")) : t("duelHint")}
      </p>
    </article>
  );
}
