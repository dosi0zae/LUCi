-- Trip Chain database (Supabase project "trip-chain", Seoul).
--
-- Every read and write goes through the app's own server routes with the secret key (src/server/db.ts).
-- Row Level Security is on for every table and no policy is granted to the anon / authenticated roles,
-- so the public Data API exposes nothing even though the project URL is public.
--
-- Run in the Supabase SQL editor. Safe to run again: every statement is "if not exists".

-- People. One row per Google account (google_sub is Google's stable account id).
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  google_sub text not null unique,
  name text not null default '',
  picture text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

-- Courses a person confirmed ("코스 확정하기"). id is the app's own id (mine-<timestamp>).
create table if not exists public.courses (
  id text primary key,
  author_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  place_ids text[] not null,
  cover_place_id text,
  cover_image text,              -- small JPEG data URL for now; moves to Storage in phase 5
  visibility text not null check (visibility in ('public', 'link', 'private')),
  translations jsonb,
  published_on date not null default current_date,
  hidden boolean not null default false,   -- set when reports are upheld: hidden, never deleted
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists courses_author_idx on public.courses (author_id);
create index if not exists courses_public_idx on public.courses (created_at desc) where visibility = 'public' and not hidden;

-- Likes and saves. course_id has no foreign key: the explore feed's sample courses live in the app, not here.
create table if not exists public.course_likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
create index if not exists course_likes_course_idx on public.course_likes (course_id);

create table if not exists public.course_saves (
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);
create index if not exists course_saves_course_idx on public.course_saves (course_id);

-- Bookmarked places ("찜한 장소"). place_id is the app's place id (sight-..., dining-...).
create table if not exists public.place_bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  place_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

-- Ratings and reviews (phase 3). One per person per course / place; editing replaces it.
create table if not exists public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  course_id text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  body text not null default '',
  visited_on date,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, user_id)
);
create index if not exists course_reviews_course_idx on public.course_reviews (course_id);

create table if not exists public.place_reviews (
  id uuid primary key default gen_random_uuid(),
  place_id text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  stars smallint not null check (stars between 1 and 5),
  body text not null default '',
  visited_on date,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (place_id, user_id)
);
create index if not exists place_reviews_place_idx on public.place_reviews (place_id);

-- Comments with one level of replies (phase 4). A deleted comment keeps its row ("삭제된 댓글") so replies stay readable.
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  course_id text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.comments (id) on delete cascade,
  body text not null,
  hidden boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists comments_course_idx on public.comments (course_id, created_at);

-- Reports (phase 4). An upheld report sets hidden = true on the target.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('course', 'comment', 'course_review', 'place_review')),
  target_id text not null,
  reason text not null default '',
  status text not null default 'open' check (status in ('open', 'hidden', 'dismissed')),
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);

-- Lock the public API down, then let the server's secret key (service_role) in.
do $$
declare t text;
begin
  foreach t in array array['profiles', 'courses', 'course_likes', 'course_saves', 'place_bookmarks',
                           'course_reviews', 'place_reviews', 'comments', 'reports'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Short share links (/s/<code>). The code is derived from the course itself, so sharing the same course twice
-- gives the same link. Nothing personal is stored: the stops, the title, the language and any map-found places.
create table if not exists public.share_links (
  code text primary key,
  place_ids text[] not null,
  title text not null default '',
  lang text,
  custom jsonb,
  created_at timestamptz not null default now(),
  last_opened_at timestamptz
);
alter table public.share_links enable row level security;
revoke all on public.share_links from anon, authenticated;
grant all on public.share_links to service_role;

-- Profile you choose yourself (step 1 of the community work): a nickname and a picture instead of the Google name
-- and photo, and the public handle other people see (u-<10 hex>, from the profile id; the id itself never leaves the server).
alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists avatar_image text;   -- small JPEG data URL; served by /api/avatar/<handle>
alter table public.profiles add column if not exists avatar_updated_at timestamptz;
alter table public.profiles add column if not exists handle text;
update public.profiles set handle = 'u-' || left(encode(sha256(convert_to(id::text, 'UTF8')), 'hex'), 10) where handle is null;
create unique index if not exists profiles_handle_idx on public.profiles (handle);

-- Who follows whom.
create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index if not exists follows_followee_idx on public.follows (followee_id);
alter table public.follows enable row level security;
revoke all on public.follows from anon, authenticated;
grant all on public.follows to service_role;

-- "둘 중 어디?" in the explore feed: one vote per person (or device, when not signed in) per pair of courses. The pair key is
-- the two course ids sorted and joined with "|", so A-vs-B and B-vs-A are the same question. The voter is the profile id for a
-- signed-in person, otherwise a random device id the app keeps in localStorage ("d-<uuid>"). Changing your mind overwrites.
create table if not exists public.course_duel_votes (
  pair_key text not null,
  voter text not null,
  picked text not null,
  created_at timestamptz not null default now(),
  primary key (pair_key, voter)
);
create index if not exists course_duel_votes_pair_idx on public.course_duel_votes (pair_key, picked);
alter table public.course_duel_votes enable row level security;
revoke all on public.course_duel_votes from anon, authenticated;
grant all on public.course_duel_votes to service_role;

-- 내 취향 찾기 picks ({ kinds, moods, pace, time }, see src/features/mobile/taste-picks.ts), or null.
alter table public.profiles add column if not exists taste jsonb;

-- Notifications (Mobile Phase DL). They are not stored: /api/me/notifications reads them from follows, likes, saves and
-- comments. This is when the person last opened the notifications screen (anything newer is unread).
alter table public.profiles add column if not exists notifications_seen_at timestamptz;
