"use client";

import { useEffect, useState } from "react";
import { ChevronDownIcon, MapPinIcon } from "@/components/layout/app-icons";
import { useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import { getNaverMapUrl } from "@/features/mobile/map-links";
import type { MobilePlace } from "@/features/mobile/mobile-data";
import { cn } from "@/lib/utils";

// A place's opening hours, read live when the place is opened (`/api/place-live`, Google Places): today's hours and
// whether it is open now, the whole week on a tap. When Google has nothing (or the service is off), our own stored
// hours show if we have them, otherwise a button to the place on Naver Map. Answers are kept for this visit only.

type Live = { found: boolean; openNow: boolean | null; weekdays: string[]; googleMapsUri: string | null };
type State = { status: "loading" } | { status: "done"; live: Live | null };

const sessionCache = new Map<string, Live | null>();
const WEEKDAY_INDEX: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

// Monday-first index of today in Seoul (Google lists the week from Monday).
function seoulWeekdayIndex(): number {
  const short = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Seoul", weekday: "short" }).format(new Date());
  return WEEKDAY_INDEX[short] ?? 0;
}

// "월요일: 오전 11:00~오후 9:00" -> ["월요일", "오전 11:00~오후 9:00"]
function splitDay(line: string): [string, string] {
  const at = line.indexOf(": ");
  return at > 0 ? [line.slice(0, at), line.slice(at + 2)] : ["", line];
}

function useLiveHours(place: MobilePlace, lang: string): State {
  const cacheKey = `${place.id}|${lang}`;
  const [state, setState] = useState<State>(() =>
    sessionCache.has(cacheKey) ? { status: "done", live: sessionCache.get(cacheKey) ?? null } : { status: "loading" },
  );

  useEffect(() => {
    if (sessionCache.has(cacheKey)) {
      return;
    }
    const controller = new AbortController();
    const query = new URLSearchParams({ name: place.name, lat: String(place.lat), lng: String(place.lng), lang });
    fetch(`/api/place-live?${query}`, { signal: controller.signal })
      .then((response) => (response.ok ? (response.json() as Promise<Live>) : null))
      .then((live) => {
        const usable = live?.found ? live : null;
        // Only a real answer is remembered; a refusal or outage is tried again the next time the place opens.
        if (live) {
          sessionCache.set(cacheKey, usable);
        }
        setState({ status: "done", live: usable });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: "done", live: null });
        }
      });
    return () => controller.abort();
  }, [cacheKey, lang, place.lat, place.lng, place.name]);

  return state;
}

// One map link at the bottom of the cell: a restaurant's Kakao page (hours and menu) always, otherwise Naver Map
// only when no hours could be shown. (Links get their colour from an inner span: the global `a { color: inherit }`
// is unlayered, so it beats a colour utility on the link itself.)
export function PlaceLiveHours({
  kakaoUrl,
  place,
  storedLines,
}: {
  kakaoUrl?: string;
  place: MobilePlace;
  storedLines: string[];
}) {
  const t = useT();
  const { locale } = useLocale();
  const state = useLiveHours(place, locale);
  const [weekOpen, setWeekOpen] = useState(false);
  const live = state.status === "done" ? state.live : null;
  const hasStored = storedLines.length > 0 && !storedLines.every((line) => !line || line === "정보 없음");
  const today = seoulWeekdayIndex();
  const noHours = !live && !hasStored && state.status === "done";
  const mapLink = kakaoUrl
    ? { href: kakaoUrl, label: t("diningCheckInfo") }
    : noHours
      ? { href: getNaverMapUrl(place), label: t("liveCheckNaver") }
      : null;

  return (
    <>
    <dl className="py-3">
      <dt className="flex items-center gap-2 text-sm font-semibold text-muted">
        {t("statHours")}
        {live && live.openNow !== null && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-bold",
              live.openNow ? "bg-primary-soft text-primary-strong" : "bg-surface-muted text-muted-strong",
            )}
          >
            {live.openNow ? t("liveOpenNow") : t("liveClosedNow")}
          </span>
        )}
        {live?.googleMapsUri && (
          <a className="ml-auto" href={live.googleMapsUri} rel="noopener noreferrer" target="_blank">
            <span className="text-[0.6875rem] font-medium text-muted">{t("liveFromGoogle")}</span>
          </a>
        )}
      </dt>
      <dd className="mt-1.5 font-bold">
        {live ? (
          <>
            {/* Today's line, with the chevron at its right, opens the whole week. */}
            <button
              aria-expanded={weekOpen}
              className="flex w-full items-center gap-2 text-left"
              onClick={() => setWeekOpen((open) => !open)}
              type="button"
            >
              <span className="min-w-0 flex-1">
                <span className="mr-1.5 text-muted-strong">{t("liveToday")}</span>
                {splitDay(live.weekdays[today] ?? "")[1]}
              </span>
              <ChevronDownIcon className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-200", weekOpen ? "rotate-180" : "rotate-0")} />
            </button>
            {weekOpen && (
              <span className="mt-2 grid gap-1 text-sm">
                {live.weekdays.map((line, index) => {
                  const [day, hours] = splitDay(line);
                  return (
                    <span className={cn("flex gap-3", index === today ? "text-foreground" : "font-semibold text-muted-strong")} key={line}>
                      <span className="w-14 shrink-0">{day}</span>
                      <span className="min-w-0">{hours}</span>
                    </span>
                  );
                })}
              </span>
            )}
          </>
        ) : state.status === "loading" && !hasStored ? (
          <span aria-busy="true" className="skeleton mt-1 block h-5 w-40 rounded-lg" />
        ) : hasStored ? (
          <span className="grid gap-0.5">
            {storedLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        ) : (
          <span className="font-semibold text-muted-strong">{t("liveNoHours")}</span>
        )}
      </dd>
    </dl>
    {mapLink && (
      <a
        className="-mx-4 flex items-center gap-2 border-t border-border px-4 py-3 text-sm font-semibold"
        href={mapLink.href}
        rel="noopener noreferrer"
        target="_blank"
      >
        <MapPinIcon className="h-4 w-4 shrink-0 text-primary" />
        <span className="min-w-0 flex-1 text-primary">{mapLink.label}</span>
        <ChevronDownIcon className="h-4 w-4 shrink-0 -rotate-90 text-muted" />
      </a>
    )}
    </>
  );
}
