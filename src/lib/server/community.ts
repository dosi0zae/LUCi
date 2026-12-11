import { createHash } from "node:crypto";
import type { FeedTrip, TripComment, TripVisibility } from "@/features/mobile/mobile-data";
import { query } from "@/lib/server/db";
import { pictureUrl } from "@/lib/server/profiles";

// What everyone sees: other people's public courses and the real like / save / comment numbers.

// Course ids that can carry likes, saves and comments: a person's course (mine-<time>) or one of the
// sample courses shipped with the app (seed-<n>).
export const COURSE_ID_PATTERN = /^(mine-\d{6,20}|seed-\d{1,4})$/;

export type CourseStats = { likes: number; saves: number; comments: number; weekly: number };

// A short public handle for an author, so the profile UUID never leaves the server.
export function authorHandle(profileId: string): string {
  return `u-${createHash("sha256").update(profileId).digest("hex").slice(0, 10)}`;
}

type FeedRow = {
  id: string;
  author_id: string;
  author_handle: string | null;
  author_name: string;
  title: string;
  description: string;
  place_ids: string[];
  cover_place_id: string | null;
  has_cover: boolean;
  visibility: TripVisibility;
  translations: FeedTrip["translations"] | null;
  published_on: string | Date;
  updated_at: Date;
  author_picture: string | null;
  has_avatar: boolean;
  avatar_updated_at: Date | null;
};

const FEED_LIMIT = 150;

// Public courses by everyone except the viewer (the viewer's own come from their account), newest first.
// The cover picture is not in the list: it is served (and cached) by /api/course-cover/<id>.
export async function readPublicCourses(viewerId: string | null): Promise<FeedTrip[]> {
  const rows = await query<FeedRow>(
    `select c.id, c.author_id, p.handle as author_handle, coalesce(nullif(p.display_name, ''), p.name) as author_name, c.title, c.description, c.place_ids, c.cover_place_id,
            c.cover_image is not null as has_cover, c.visibility, c.translations, c.published_on, c.updated_at,
            p.picture as author_picture, p.avatar_image is not null as has_avatar, p.avatar_updated_at
     from courses c join profiles p on p.id = c.author_id
     where c.visibility = 'public' and not c.hidden and ($1::uuid is null or c.author_id <> $1::uuid)
     order by c.created_at desc
     limit ${FEED_LIMIT}`,
    [viewerId],
  );
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    authorHandle: row.author_handle ?? authorHandle(row.author_id),
    authorName: row.author_name || "Trip Chain",
    visibility: row.visibility,
    placeIds: row.place_ids,
    likes: 0,
    comments: 0,
    saved: 0,
    rankScore: 0,
    isMine: false,
    publishedAt:
      row.published_on instanceof Date ? row.published_on.toISOString().slice(0, 10) : String(row.published_on).slice(0, 10),
    ...(row.cover_place_id ? { coverPlaceId: row.cover_place_id } : {}),
    ...(row.has_cover ? { coverImage: `/api/course-cover/${row.id}?v=${row.updated_at.getTime()}` } : {}),
    ...(row.translations ? { translations: row.translations } : {}),
    ...(() => {
      const picture = pictureUrl({ handle: row.author_handle, picture: row.author_picture, has_avatar: row.has_avatar, avatar_updated_at: row.avatar_updated_at });
      return picture ? { authorPicture: picture } : {};
    })(),
  }));
}

// Real numbers per course. Likes and saves leave out the viewer's own (the app adds those from the
// device, so a tap shows at once); comments count everyone's visible comments; `weekly` is all three
// in the last 7 days, used by the weekly ranking.
export async function readCourseStats(viewerId: string | null): Promise<Record<string, CourseStats>> {
  const rows = await query<{ course_id: string; likes: number; saves: number; comments: number; weekly: number }>(
    `with activity as (
       select course_id, 'like' as kind, created_at from course_likes where $1::uuid is null or user_id <> $1::uuid
       union all
       select course_id, 'save', created_at from course_saves where $1::uuid is null or user_id <> $1::uuid
       union all
       select course_id, 'comment', created_at from comments where not hidden and deleted_at is null
     )
     select course_id,
            count(*) filter (where kind = 'like')::int as likes,
            count(*) filter (where kind = 'save')::int as saves,
            count(*) filter (where kind = 'comment')::int as comments,
            count(*) filter (where created_at > now() - interval '7 days')::int as weekly
     from activity group by course_id`,
    [viewerId],
  );
  return Object.fromEntries(
    rows.map((row) => [row.course_id, { likes: row.likes, saves: row.saves, comments: row.comments, weekly: row.weekly }]),
  );
}

type CommentRow = {
  id: string;
  body: string;
  created_at: Date;
  user_id: string;
  author_name: string;
  author_handle: string | null;
  author_picture: string | null;
  has_avatar: boolean;
  avatar_updated_at: Date | null;
};

export async function readComments(courseId: string, viewerId: string | null): Promise<TripComment[]> {
  const rows = await query<CommentRow>(
    `select c.id, c.body, c.created_at, c.user_id, coalesce(nullif(p.display_name, ''), p.name) as author_name,
            p.handle as author_handle, p.picture as author_picture, p.avatar_image is not null as has_avatar, p.avatar_updated_at
     from comments c join profiles p on p.id = c.user_id
     where c.course_id = $1 and not c.hidden and c.deleted_at is null
     order by c.created_at desc
     limit 200`,
    [courseId],
  );
  return rows.map((row) => ({
    id: row.id,
    authorName: row.author_name || "Trip Chain",
    text: row.body,
    createdAt: row.created_at.toISOString(),
    isMine: viewerId !== null && row.user_id === viewerId,
    ...(row.author_handle ? { authorHandle: row.author_handle } : {}),
    ...(row.has_avatar && row.author_handle
      ? { authorPicture: `/api/avatar/${row.author_handle}?v=${row.avatar_updated_at?.getTime() ?? 0}` }
      : row.author_picture
        ? { authorPicture: row.author_picture }
        : {}),
  }));
}
