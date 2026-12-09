"use client";

import { useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import { getPlacesByIds, getTripCoverPlace, localizePlace, localizeTrip, type FeedTrip } from "@/features/mobile/mobile-data";
import { PlacePhoto } from "@/features/mobile/place-photo";

// "비슷한 코스" under a course's stops: other courses that share its places, its district or its kinds of places, as a row of
// small cards to swipe through. Private courses and the course itself are left out.

const MAX_SIMILAR = 6;

export function findSimilarTrips(trip: FeedTrip, all: FeedTrip[]): FeedTrip[] {
  const places = getPlacesByIds(trip.placeIds);
  const placeIds = new Set(trip.placeIds);
  const areas = new Set(places.map((place) => place.area));
  const categories = new Set(places.map((place) => place.category));
  const coverArea = getTripCoverPlace(trip)?.area;
  return all
    .filter((other) => other.id !== trip.id && other.visibility !== "private")
    .map((other) => {
      const otherPlaces = getPlacesByIds(other.placeIds);
      const sharedPlaces = other.placeIds.filter((id) => placeIds.has(id)).length;
      const sharedAreas = new Set(otherPlaces.filter((place) => areas.has(place.area)).map((place) => place.area)).size;
      const otherCategories = new Set(otherPlaces.map((place) => place.category));
      const sharedCategories = [...otherCategories].filter((category) => categories.has(category)).length;
      const categoryOverlap = sharedCategories / Math.max(1, new Set([...categories, ...otherCategories]).size);
      const sameCover = coverArea && getTripCoverPlace(other)?.area === coverArea ? 1 : 0;
      return { other, score: sharedPlaces * 3 + sameCover * 2 + sharedAreas + categoryOverlap * 2 };
    })
    .filter((entry) => entry.score >= 2)
    .sort((a, b) => b.score - a.score || b.other.rankScore - a.other.rankScore)
    .slice(0, MAX_SIMILAR)
    .map((entry) => entry.other);
}

export function SimilarCourses({ onOpenTrip, trips }: { onOpenTrip: (trip: FeedTrip) => void; trips: FeedTrip[] }) {
  const t = useT();
  const { locale } = useLocale();
  if (trips.length === 0) {
    return null;
  }
  return (
    <section className="mt-6">
      <h3 className="text-lg font-extrabold">{t("similarCoursesHeading")}</h3>
      <div className="place-list-scroll -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
        {trips.map((trip) => {
          const cover = getTripCoverPlace(trip);
          const localizedCover = cover ? localizePlace(cover, locale) : undefined;
          return (
            <button
              className="w-36 shrink-0 text-left active:scale-[0.98]"
              key={trip.id}
              onClick={() => onOpenTrip(trip)}
              type="button"
            >
              <span className="block aspect-[4/3] overflow-hidden rounded-2xl bg-surface-muted">
                {trip.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt="" className="h-full w-full object-cover" src={trip.coverImage} />
                ) : localizedCover ? (
                  <PlacePhoto className="h-full w-full" place={localizedCover} />
                ) : null}
              </span>
              <span className="mt-2 line-clamp-2 break-keep text-sm font-bold leading-snug">{localizeTrip(trip, locale).title}</span>
              <span className="mt-0.5 block truncate text-xs font-semibold text-muted">
                {localizedCover?.area ? `${localizedCover.area} · ` : ""}
                {t("placesCount", { count: trip.placeIds.length })}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
