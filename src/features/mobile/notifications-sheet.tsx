"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeftIcon, BookmarkIcon, CommentIcon, HeartIcon, UserPlusIcon } from "@/components/layout/app-icons";
import { useT } from "@/features/mobile/i18n/i18n-context";
import { ProfileAvatar } from "@/features/mobile/my-badge";
import {
  categoryOf,
  groupNotifications,
  sectionOf,
  type AppNotification,
  type NotificationCategory,
  type NotificationGroup,
  type NotificationSection,
} from "@/features/mobile/notifications";
import { SlidingTabs } from "@/features/mobile/sliding-tabs";
import { cn } from "@/lib/utils";

type Filter = "all" | NotificationCategory;
const FILTERS: Filter[] = ["all", "follow", "reaction", "comment"];
const SECTIONS: NotificationSection[] = ["today", "week", "earlier"];

// 알림: what happened around you, newest first, in 오늘 / 이번 주 / 이전, filtered by 전체 / 팔로우 / 반응 / 댓글. A row opens
// what it is about: the person (a follow) or the course (a like, save, comment or reply). Rows that were new when the
// screen opened keep a soft blue tint while it is open.
export function NotificationsSheet({
  items,
  leaving = false,
  loaded,
  onClose,
  onOpenCourse,
  onOpenPerson,
  seenAt,
  signedIn,
}: {
  items: AppNotification[];
  // Closed: slides away (see useExitPresence).
  leaving?: boolean;
  loaded: boolean;
  onClose: () => void;
  onOpenCourse: (courseId: string) => void;
  onOpenPerson: (handle: string) => void;
  // When the screen was last opened before this time (what is newer shows as new).
  seenAt: string | null;
  signedIn: boolean;
}) {
  const t = useT();
  const [filter, setFilter] = useState<Filter>("all");
  // What counts as read on this screen: as of the last visit, until 모두 읽음 (or a row tapped) clears the tint.
  const [readAt, setReadAt] = useState(seenAt);
  const [readKeys, setReadKeys] = useState<Set<string>>(() => new Set());
  const groups = groupNotifications(
    items.filter((item) => filter === "all" || categoryOf(item.kind) === filter),
    readAt,
  ).map((group) => (readKeys.has(group.key) ? { ...group, unread: false } : group));
  const anyUnread = groups.some((group) => group.unread);
  // "Now" as of opening the screen (times and sections do not tick while it is open).
  const [now] = useState(() => Date.now());

  return (
    <div className={cn("absolute inset-0 z-50 flex flex-col bg-background", leaving ? "detail-page-out" : "detail-page")}>
      <header className="flex items-center gap-3.5 px-4 pb-3 [padding-top:calc(0.75rem+env(safe-area-inset-top))]">
        <button
          aria-label={t("backAria")}
          className="ios-glass grid h-11 w-11 place-items-center rounded-full text-muted-strong"
          onClick={onClose}
          type="button"
        >
          <ArrowLeftIcon className="h-[1.375rem] w-[1.375rem]" />
        </button>
        <h1 className="text-lg font-extrabold">{t("notifTitle")}</h1>
        {signedIn && anyUnread && (
          <button
            className="ml-auto px-1 py-2 text-sm font-bold text-primary transition active:opacity-60"
            onClick={() => setReadAt(new Date().toISOString())}
            type="button"
          >
            {t("notifMarkAllRead")}
          </button>
        )}
      </header>

      {signedIn && (
        <div className="flex justify-center px-5 pb-2 pt-1">
          <SlidingTabs
            onChange={setFilter}
            options={FILTERS.map((value) => ({
              value,
              label:
                value === "all" ? (
                  t("notifTabAll")
                ) : (
                  <span className="flex items-center gap-1.5">
                    <CategoryIcon category={value} className="h-4 w-4" />
                    {t(value === "follow" ? "notifTabFollow" : value === "reaction" ? "notifTabReaction" : "notifTabComment")}
                  </span>
                ),
              ariaLabel: t(
                value === "all" ? "notifTabAll" : value === "follow" ? "notifTabFollow" : value === "reaction" ? "notifTabReaction" : "notifTabComment",
              ),
            }))}
            value={filter}
          />
        </div>
      )}

      <div className="app-scroll-area min-h-0 flex-1 overflow-y-auto px-5 pb-10 pt-3">
        {!signedIn ? (
          <Empty>{t("notifSignIn")}</Empty>
        ) : groups.length === 0 ? (
          loaded && <Empty>{t("notifEmpty")}</Empty>
        ) : (
          SECTIONS.map((section) => {
            const rows = groups.filter((group) => sectionOf(group.createdAt, now) === section);
            if (rows.length === 0) return null;
            return (
              <section className="mb-6" key={section}>
                <h2 className="mb-2 px-1 text-sm font-extrabold text-muted-strong">
                  {t(section === "today" ? "notifToday" : section === "week" ? "notifThisWeek" : "notifEarlier")}
                </h2>
                <ul className="ios-row divide-y divide-black/5 overflow-hidden p-0">
                  {rows.map((group) => (
                    <li key={group.key}>
                      <Row
                        group={group}
                        now={now}
                        onOpenCourse={(courseId) => {
                          setReadKeys((keys) => new Set(keys).add(group.key));
                          onOpenCourse(courseId);
                        }}
                        onOpenPerson={(handle) => {
                          setReadKeys((keys) => new Set(keys).add(group.key));
                          onOpenPerson(handle);
                        }}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="mx-auto mt-16 max-w-[17rem] text-balance break-keep text-center text-sm font-semibold text-muted">{children}</p>;
}

function Row({
  group,
  now,
  onOpenCourse,
  onOpenPerson,
}: {
  group: NotificationGroup;
  now: number;
  onOpenCourse: (courseId: string) => void;
  onOpenPerson: (handle: string) => void;
}) {
  const t = useT();
  const first = group.actors[0];
  const others = group.actors.length - 1;
  const course = group.courseTitle || t("notifCourseFallback");
  const text =
    group.kind === "follow"
      ? others > 0
        ? t("notifFollowMany", { name: first.name, n: others })
        : t("notifFollowOne", { name: first.name })
      : group.kind === "like"
        ? others > 0
          ? t("notifLikeMany", { name: first.name, n: others, course })
          : t("notifLikeOne", { name: first.name, course })
        : group.kind === "save"
          ? others > 0
            ? t("notifSaveMany", { name: first.name, n: others, course })
            : t("notifSaveOne", { name: first.name, course })
          : group.kind === "comment"
            ? t("notifComment", { name: first.name, course })
            : t("notifReply", { name: first.name });

  return (
    <button
      className={cn(
        "flex w-full items-start gap-3 px-4 py-3.5 text-left transition active:bg-black/5",
        group.unread ? "bg-primary-soft/60" : "bg-transparent",
      )}
      onClick={() => (group.kind === "follow" || !group.courseId ? onOpenPerson(first.handle) : onOpenCourse(group.courseId))}
      type="button"
    >
      <span className="relative shrink-0">
        <ProfileAvatar className="h-10 w-10" iconClassName="h-5 w-5" picture={first.picture} />
        <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-background text-primary shadow-[0_1px_3px_rgba(15,23,42,0.16)]">
          <KindIcon kind={group.kind} />
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-keep text-sm font-semibold leading-5 text-foreground">{text}</span>
        {group.body && <span className="mt-1 line-clamp-2 block break-keep text-sm leading-5 text-muted-strong">{group.body}</span>}
        <span className="mt-1 block text-xs font-semibold text-muted">{timeAgo(group.createdAt, now, t)}</span>
      </span>
      {group.unread && <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
    </button>
  );
}

// The icon for a category (the tabs here and the 설정 chips): 팔로우 a person with a plus, 반응 a heart, 댓글 a speech bubble.
export function CategoryIcon({ category, className }: { category: NotificationCategory; className?: string }) {
  if (category === "follow") return <UserPlusIcon className={className} />;
  if (category === "reaction") return <HeartIcon className={className} />;
  return <CommentIcon className={className} />;
}

function KindIcon({ kind }: { kind: NotificationGroup["kind"] }) {
  if (kind === "follow") return <UserPlusIcon className="h-3 w-3" />;
  if (kind === "like") return <HeartIcon className="h-3 w-3" filled />;
  if (kind === "save") return <BookmarkIcon className="h-3 w-3" />;
  return <CommentIcon className="h-3 w-3" />;
}

function timeAgo(createdAt: string, now: number, t: ReturnType<typeof useT>) {
  const minutes = Math.max(0, Math.floor((now - Date.parse(createdAt)) / 60_000));
  if (minutes < 1) return t("notifJustNow");
  if (minutes < 60) return t("notifMinutes", { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("notifHours", { n: hours });
  return t("notifDays", { n: Math.floor(hours / 24) });
}
