import { query } from "@/lib/server/db";
import { pictureUrl } from "@/lib/server/profiles";

// Notifications are read from what already exists, not stored: someone followed you, liked or saved one of your courses,
// commented on one, or replied to your comment. The last 60 days, newest first. What is newer than the person's
// notifications_seen_at is unread.

export type NotificationKind = "follow" | "like" | "save" | "comment" | "reply";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  actor: { handle: string; name: string; picture: string | null };
  courseId?: string;
  courseTitle?: string;
  commentId?: string;
  // The comment's text (comment and reply), cut short.
  body?: string;
  createdAt: string;
};

type Row = {
  kind: NotificationKind;
  course_id: string | null;
  comment_id: string | null;
  body: string | null;
  created_at: Date;
  handle: string | null;
  actor_name: string;
  picture: string | null;
  has_avatar: boolean;
  avatar_updated_at: Date | null;
  course_title: string | null;
};

const LIMIT = 200;

export async function readNotifications(userId: string): Promise<{ items: AppNotification[]; seenAt: string | null }> {
  const [rows, [seen]] = await Promise.all([
    query<Row>(
      `with mine as (select id from courses where author_id = $1),
            my_comments as (select id from comments where user_id = $1)
       select e.kind, e.course_id, e.comment_id, e.body, e.created_at,
              p.handle, coalesce(nullif(p.display_name, ''), p.name) as actor_name,
              p.picture, p.avatar_image is not null as has_avatar, p.avatar_updated_at,
              co.title as course_title
       from (
         select 'follow' as kind, f.follower_id as actor_id, null::text as course_id, null::uuid as comment_id, null::text as body, f.created_at
           from follows f where f.followee_id = $1
         union all
         select 'like', l.user_id, l.course_id, null, null, l.created_at
           from course_likes l where l.course_id in (select id from mine) and l.user_id <> $1
         union all
         select 'save', s.user_id, s.course_id, null, null, s.created_at
           from course_saves s where s.course_id in (select id from mine) and s.user_id <> $1
         union all
         select 'comment', c.user_id, c.course_id, c.id, c.body, c.created_at
           from comments c
           where c.course_id in (select id from mine) and c.user_id <> $1 and not c.hidden and c.deleted_at is null
             and (c.parent_id is null or c.parent_id not in (select id from my_comments))
         union all
         select 'reply', c.user_id, c.course_id, c.id, c.body, c.created_at
           from comments c
           where c.parent_id in (select id from my_comments) and c.user_id <> $1 and not c.hidden and c.deleted_at is null
       ) e
       join profiles p on p.id = e.actor_id
       left join courses co on co.id = e.course_id
       where e.created_at > now() - interval '60 days'
       order by e.created_at desc
       limit ${LIMIT}`,
      [userId],
    ),
    query<{ seen: Date | null }>("select notifications_seen_at as seen from profiles where id = $1", [userId]),
  ]);
  const items = rows
    .filter((row) => row.handle)
    .map((row): AppNotification => {
      const handle = row.handle as string;
      return {
        id: [row.kind, handle, row.course_id ?? "", row.comment_id ?? ""].join(":"),
        kind: row.kind,
        actor: {
          handle,
          name: row.actor_name || "Trip Chain",
          picture: pictureUrl({ handle, picture: row.picture, has_avatar: row.has_avatar, avatar_updated_at: row.avatar_updated_at }),
        },
        ...(row.course_id ? { courseId: row.course_id } : {}),
        ...(row.course_title ? { courseTitle: row.course_title } : {}),
        ...(row.comment_id ? { commentId: row.comment_id } : {}),
        ...(row.body ? { body: row.body.slice(0, 120) } : {}),
        createdAt: row.created_at.toISOString(),
      };
    });
  return { items, seenAt: seen?.seen ? seen.seen.toISOString() : null };
}

export async function markNotificationsSeen(userId: string): Promise<string> {
  const [row] = await query<{ seen: Date }>(
    "update profiles set notifications_seen_at = now() where id = $1 returning notifications_seen_at as seen",
    [userId],
  );
  return row.seen.toISOString();
}
