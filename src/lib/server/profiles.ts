import type { FeedTrip, TripVisibility } from "@/features/mobile/mobile-data";
import { authorHandle } from "@/lib/server/community";
import { query } from "@/lib/server/db";

// Public profiles: the name and picture a person chose (else their Google ones), their handle, follower numbers
// and public courses. Shared SQL pieces keep the "chosen name, else Google name" rule in one place.

export const NAME_SQL = "coalesce(nullif(p.display_name, ''), p.name)";

export const NICKNAME_MAX = 20;
export const AVATAR_MAX_CHARS = 120_000; // the app sends a 256 px JPEG, about 15-40 KB as a data URL

type PictureRow = { handle: string | null; picture: string | null; has_avatar: boolean; avatar_updated_at: Date | null };

// The picture to show: the person's own upload (served and cached by /api/avatar/<handle>), else the Google photo.
export function pictureUrl(row: PictureRow): string | null {
  if (row.has_avatar && row.handle) {
    return `/api/avatar/${row.handle}?v=${row.avatar_updated_at?.getTime() ?? 0}`;
  }
  return row.picture || null;
}

export const PICTURE_COLUMNS = "p.handle, p.picture, p.avatar_image is not null as has_avatar, p.avatar_updated_at";

// Gives a profile its handle if it has none yet (rows made before handles existed are filled by schema.sql).
export async function ensureHandle(profileId: string): Promise<string> {
  const handle = authorHandle(profileId);
  await query("update profiles set handle = $2 where id = $1 and handle is null", [profileId, handle]);
  return handle;
}

export type OwnProfile = {
  handle: string;
  displayName: string;
  googleName: string;
  // False until the person has been asked for a nickname (the first sign-in asks once). Picking "keep my Google name"
  // stores an empty nickname, which counts as chosen.
  nicknameChosen: boolean;
  picture: string | null;
  hasOwnPicture: boolean;
  followers: number;
  following: number;
  // 내 취향 picks (taste-picks.ts) kept on the account, or null.
  taste: unknown;
};

export async function readOwnProfile(profileId: string): Promise<OwnProfile | null> {
  const [row] = await query<PictureRow & { display_name: string | null; name: string; taste: unknown; followers: number; following: number }>(
    `select ${PICTURE_COLUMNS}, p.display_name, p.name, p.taste,
            (select count(*)::int from follows where followee_id = p.id) as followers,
            (select count(*)::int from follows where follower_id = p.id) as following
     from profiles p where p.id = $1`,
    [profileId],
  );
  if (!row) {
    return null;
  }
  return {
    handle: row.handle ?? (await ensureHandle(profileId)),
    displayName: row.display_name || row.name,
    googleName: row.name,
    nicknameChosen: row.display_name !== null,
    picture: pictureUrl(row),
    hasOwnPicture: row.has_avatar,
    followers: row.followers,
    following: row.following,
    taste: row.taste ?? null,
  };
}

export type PublicProfile = {
  handle: string;
  name: string;
  picture: string | null;
  followers: number;
  following: number;
  isFollowing: boolean;
  isMe: boolean;
  trips: FeedTrip[];
};

type ProfileRow = PictureRow & { id: string; author_name: string; followers: number; following: number; is_following: boolean };
type CourseRow = {
  id: string;
  title: string;
  description: string;
  place_ids: string[];
  cover_place_id: string | null;
  has_cover: boolean;
  visibility: TripVisibility;
  translations: FeedTrip["translations"] | null;
  published_on: string | Date;
  updated_at: Date;
};

export async function readPublicProfile(handle: string, viewerId: string | null): Promise<PublicProfile | null> {
  const [row] = await query<ProfileRow>(
    `select p.id, ${NAME_SQL} as author_name, ${PICTURE_COLUMNS},
            (select count(*)::int from follows where followee_id = p.id) as followers,
            (select count(*)::int from follows where follower_id = p.id) as following,
            exists(select 1 from follows where follower_id = $2::uuid and followee_id = p.id) as is_following
     from profiles p where p.handle = $1`,
    [handle, viewerId],
  );
  if (!row) {
    return null;
  }
  const courses = await query<CourseRow>(
    `select id, title, description, place_ids, cover_place_id, cover_image is not null as has_cover, visibility,
            translations, published_on, updated_at
     from courses where author_id = $1 and visibility = 'public' and not hidden
     order by created_at desc limit 100`,
    [row.id],
  );
  return {
    handle,
    name: row.author_name || "Trip Chain",
    picture: pictureUrl(row),
    followers: row.followers,
    following: row.following,
    isFollowing: row.is_following,
    isMe: viewerId === row.id,
    trips: courses.map((course) => ({
      id: course.id,
      title: course.title,
      description: course.description,
      authorHandle: handle,
      authorName: row.author_name || "Trip Chain",
      visibility: course.visibility,
      placeIds: course.place_ids,
      likes: 0,
      comments: 0,
      saved: 0,
      rankScore: 0,
      isMine: viewerId === row.id,
      publishedAt:
        course.published_on instanceof Date
          ? course.published_on.toISOString().slice(0, 10)
          : String(course.published_on).slice(0, 10),
      ...(course.cover_place_id ? { coverPlaceId: course.cover_place_id } : {}),
      ...(course.has_cover ? { coverImage: `/api/course-cover/${course.id}?v=${course.updated_at.getTime()}` } : {}),
      ...(course.translations ? { translations: course.translations } : {}),
    })),
  };
}

// Handles of the people the viewer follows (the explore feed's "팔로잉" filter).
export async function readFollowingHandles(viewerId: string): Promise<string[]> {
  const rows = await query<{ handle: string }>(
    "select p.handle from follows f join profiles p on p.id = f.followee_id where f.follower_id = $1 and p.handle is not null",
    [viewerId],
  );
  return rows.map((row) => row.handle);
}
