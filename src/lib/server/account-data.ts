import type { PoolClient } from "pg";
import type { FeedTrip, TripVisibility } from "@/features/mobile/mobile-data";
import { query } from "@/lib/server/db";

// Reading and checking a signed-in person's own data: liked / saved courses, bookmarked places and
// the courses they confirmed. Everything coming from the browser is checked here before it is stored.

export type IdSets = { likedIds: string[]; savedIds: string[]; bookmarkedPlaceIds: string[] };

const ID_PATTERN = /^[\w.:-]{1,100}$/;
const MAX_IDS = 2000;
const MAX_TRIPS = 300;
const MAX_COVER_CHARS = 400_000; // the app makes covers at 720 px JPEG, about 80-150 KB as a data URL
const VISIBILITIES: TripVisibility[] = ["public", "link", "private"];

export function cleanIds(value: unknown): string[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const ids = [...new Set(value.filter((id): id is string => typeof id === "string" && ID_PATTERN.test(id)))];
  return ids.slice(0, MAX_IDS);
}

export function cleanIdSets(body: Record<string, unknown>): IdSets | null {
  const likedIds = cleanIds(body.likedIds);
  const savedIds = cleanIds(body.savedIds);
  const bookmarkedPlaceIds = cleanIds(body.bookmarkedPlaceIds);
  return likedIds && savedIds && bookmarkedPlaceIds ? { likedIds, savedIds, bookmarkedPlaceIds } : null;
}

export type CleanTrip = {
  id: string;
  title: string;
  description: string;
  placeIds: string[];
  coverPlaceId: string | null;
  coverImage: string | null;
  visibility: TripVisibility;
  translations: unknown;
  publishedAt: string;
};

export function cleanTrip(value: unknown): CleanTrip | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const trip = value as Record<string, unknown>;
  const placeIds = cleanIds(trip.placeIds);
  if (typeof trip.id !== "string" || !/^mine-\d{6,20}$/.test(trip.id) || !placeIds?.length || placeIds.length > 40) {
    return null;
  }
  if (typeof trip.title !== "string" || !VISIBILITIES.includes(trip.visibility as TripVisibility)) {
    return null;
  }
  const cover =
    typeof trip.coverImage === "string" &&
    trip.coverImage.startsWith("data:image/") &&
    trip.coverImage.length <= MAX_COVER_CHARS
      ? trip.coverImage
      : null;
  const translations =
    trip.translations && typeof trip.translations === "object" && JSON.stringify(trip.translations).length <= 12_000
      ? trip.translations
      : null;
  const publishedAt =
    typeof trip.publishedAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(trip.publishedAt)
      ? trip.publishedAt
      : new Date().toISOString().slice(0, 10);
  return {
    id: trip.id,
    title: trip.title.slice(0, 120),
    description: typeof trip.description === "string" ? trip.description.slice(0, 2000) : "",
    placeIds,
    coverPlaceId: typeof trip.coverPlaceId === "string" && ID_PATTERN.test(trip.coverPlaceId) ? trip.coverPlaceId : null,
    coverImage: cover,
    visibility: trip.visibility as TripVisibility,
    translations,
    publishedAt,
  };
}

export async function countTrips(userId: string): Promise<number> {
  const [row] = await query<{ n: string }>("select count(*) as n from courses where author_id = $1", [userId]);
  return Number(row?.n ?? 0);
}

export const TRIP_LIMIT = MAX_TRIPS;

// Writes one course. A course id that already belongs to someone else is left alone.
export async function upsertTrip(userId: string, trip: CleanTrip): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `insert into courses (id, author_id, title, description, place_ids, cover_place_id, cover_image, visibility, translations, published_on)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     on conflict (id) do update set
       title = excluded.title, description = excluded.description, place_ids = excluded.place_ids,
       cover_place_id = excluded.cover_place_id, cover_image = excluded.cover_image, visibility = excluded.visibility,
       translations = excluded.translations, updated_at = now()
     where courses.author_id = excluded.author_id
     returning id`,
    [
      trip.id,
      userId,
      trip.title,
      trip.description,
      trip.placeIds,
      trip.coverPlaceId,
      trip.coverImage,
      trip.visibility,
      trip.translations === null ? null : JSON.stringify(trip.translations),
      trip.publishedAt,
    ],
  );
  return rows.length > 0;
}

const SET_TABLES = [
  { key: "likedIds", table: "course_likes", column: "course_id" },
  { key: "savedIds", table: "course_saves", column: "course_id" },
  { key: "bookmarkedPlaceIds", table: "place_bookmarks", column: "place_id" },
] as const;

// replace: the stored sets become exactly `sets`. merge: `sets` is added to what is stored.
export async function writeIdSets(client: PoolClient, userId: string, sets: IdSets, mode: "replace" | "merge") {
  for (const { key, table, column } of SET_TABLES) {
    if (mode === "replace") {
      await client.query(`delete from ${table} where user_id = $1 and not (${column} = any($2::text[]))`, [userId, sets[key]]);
    }
    await client.query(
      `insert into ${table} (user_id, ${column}) select $1, unnest($2::text[]) on conflict do nothing`,
      [userId, sets[key]],
    );
  }
}

type TripRow = {
  id: string;
  title: string;
  description: string;
  place_ids: string[];
  cover_place_id: string | null;
  cover_image: string | null;
  visibility: TripVisibility;
  translations: FeedTrip["translations"] | null;
  published_on: string | Date;
  author_name: string;
};

export async function readAccountState(userId: string): Promise<IdSets & { publishedTrips: FeedTrip[] }> {
  const [likes, saves, bookmarks, trips] = await Promise.all([
    query<{ id: string }>("select course_id as id from course_likes where user_id = $1 order by created_at", [userId]),
    query<{ id: string }>("select course_id as id from course_saves where user_id = $1 order by created_at", [userId]),
    query<{ id: string }>("select place_id as id from place_bookmarks where user_id = $1 order by created_at", [userId]),
    query<TripRow>(
      `select c.id, c.title, c.description, c.place_ids, c.cover_place_id, c.cover_image, c.visibility, c.translations,
              c.published_on, coalesce(nullif(p.display_name, ''), p.name) as author_name
       from courses c join profiles p on p.id = c.author_id
       where c.author_id = $1 order by c.created_at desc`,
      [userId],
    ),
  ]);
  return {
    likedIds: likes.map((row) => row.id),
    savedIds: saves.map((row) => row.id),
    bookmarkedPlaceIds: bookmarks.map((row) => row.id),
    publishedTrips: trips.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      authorHandle: "you",
      authorName: row.author_name,
      visibility: row.visibility,
      placeIds: row.place_ids,
      likes: 0,
      comments: 0,
      saved: 0,
      rankScore: 70,
      isMine: true,
      publishedAt:
        row.published_on instanceof Date ? row.published_on.toISOString().slice(0, 10) : String(row.published_on).slice(0, 10),
      ...(row.cover_place_id ? { coverPlaceId: row.cover_place_id } : {}),
      ...(row.cover_image ? { coverImage: row.cover_image } : {}),
      ...(row.translations ? { translations: row.translations } : {}),
    })),
  };
}
