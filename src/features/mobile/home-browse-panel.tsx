"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from "react";
import { ArrowLeftIcon, CompassIcon } from "@/components/layout/app-icons";
import { useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import { getTripCoverPlace, localizePlace, localizeTrip, type FeedTrip } from "@/features/mobile/mobile-data";
import { PlacePhoto } from "@/features/mobile/place-photo";
import { LegalLinks } from "@/features/mobile/legal-links";
import { PlaceScroller } from "@/features/mobile/place-scroller";
import { SlidingTabs } from "@/features/mobile/sliding-tabs";
import { TripFeedList } from "@/features/mobile/trip-feed-list";
import { cn } from "@/lib/utils";

// "탐색" (a preview of the explore tab): a sheet at the bottom of the first screen (plan C of the first-screen redesign).
// It carries the explore tab's name so a first-time visitor sees they are the same thing.
//
// Four resting states, by how high the sheet stands:
//   tucked: just the handle and the title;
//   peek:   the title, the 실시간 / 주간 / 팔로잉 tabs and a sideways row of course cards;
//   half:   the sheet's top at 40% of the screen, already wearing the explore list (the cards stacked vertically);
//   open:   over the whole screen with the explore screen's own top; the real explore tab then takes its place.
//
// Between peek and half the cards move with the finger: each photo, with its rank circle, travels from its spot in the
// sideways row to its spot in the vertical list in proportion to how far the handle has been pulled. On letting go the
// sheet settles on the nearest state (a flick counts) and the photos finish the trip or go back. The handle is the only
// way up (no expand icon). Coming back from explore plays it backwards. The terms / privacy links sit in a strip of
// their own below the sheet while it rests low.

// 전체 only in the list (half / open), where the sheet wears explore's own tabs; the row has the rankings only.
export type HomeBrowseSort = "live" | "all" | "weekly" | "following";
export type TrendSheetMode = "tucked" | "peek" | "half" | "open";

const ROW_COUNT = 10;
const LIST_COUNT = 6;
const MORPH_COUNT = 4;
const SETTLE_MS = 440;
// The strip at the very bottom with the terms / privacy links: the sheet rests above it while low.
const LEGAL_STRIP_PX = 34;
// Tucked: the handle and the title with room under it (it looked cramped against the terms strip at 84).
// The peek state's height above the terms strip: handle, title and the row's photos with a little room under them.
const PEEK_CONTENT_PX = 234;
const TUCKED_PX = 102 + LEGAL_STRIP_PX;
const HALF_RATIO = 0.4;
// How long after the sheet starts opening the explore tab takes over (the sheet and the photos have arrived).
export const TREND_HANDOVER_MS = 480;

type Box = { left: number; top: number; width: number; height: number };
type MorphGeometry = {
  id: string;
  from: Box; // the photo in the row, in the frame, as measured
  to: Box; // the photo in the vertical list, relative to the sheet's top
  fromBadge: { x: number; y: number }; // rank circle offset from the photo's corner in the row
  toBadge: { x: number; y: number }; // and in the list
};
type MorphItem = { id: string; src: string; rank: number | null };
// The "탐색" title: from the row face's heading to the list face's, relative to the sheet's top (row: as at peek).
type TitleGeometry = { from: { left: number; top: number; size: number }; to: { left: number; top: number; size: number } };
// The tabs' shape in one place: the track and each option's button (left: in the frame; top: from the sheet's top,
// which holds wherever the sheet is, since everything rides with it), and the label size.
type TabsShape = { track: Box; buttons: Record<string, Box>; font: number; long: boolean };
// Two shapes: the row's small tabs and the list's tabs, which are explore's own (same options, size and place from half
// on). The travelling tabs change shape between them (sizes, positions, short to long labels, 전체 growing in).
// `grow`: the row has no tabs of its own (photos only), so the bar grows out of the gap under the title as the sheet rises
// (narrower and faded at first) instead of popping in at the end.
type TabsGeometry = { row: TabsShape; list: TabsShape; grow: boolean };
const TAB_VALUES = ["live", "all", "weekly", "following"] as const;
// The travelling labels are drawn at explore's size and scaled down for the small tabs.
const TAB_BASE_FONT = 15;

function mixBox(a: Box, b: Box, p: number): Box {
  return { left: lerp(a.left, b.left, p), top: lerp(a.top, b.top, p), width: lerp(a.width, b.width, p), height: lerp(a.height, b.height, p) };
}

// An option's button in a shape. One the shape lacks (전체 in the small tabs) is a zero-width point between its
// neighbours, so it grows out from between them.
function tabBox(shape: TabsShape, value: string): { box: Box; shown: number } {
  const own = shape.buttons[value];
  if (own) return { box: own, shown: 1 };
  const index = TAB_VALUES.indexOf(value as (typeof TAB_VALUES)[number]);
  const before = TAB_VALUES.slice(0, index).reverse().map((v) => shape.buttons[v]).find(Boolean);
  const after = TAB_VALUES.slice(index + 1).map((v) => shape.buttons[v]).find(Boolean);
  const x0 = before ? before.left + before.width : shape.track.left;
  const x1 = after ? after.left : shape.track.left + shape.track.width;
  return { box: { left: (x0 + x1) / 2, top: shape.track.top + 4, width: 0, height: shape.track.height - 8 }, shown: 0 };
}

function peekPx() {
  // Just the header and the row of photos (nothing under them): the same height on every screen. Mirrors --trend-peek.
  return PEEK_CONTENT_PX + LEGAL_STRIP_PX;
}

function lerp(a: number, b: number, p: number) {
  return a + (b - a) * p;
}

export function HomeTrendSheet({
  trips,
  tasteOrder,
  followingHandles,
  showFollowing,
  mode,
  hidden,
  enterDelayMs,
  unfoldOnMount,
  sort,
  onSortChange,
  likedIds,
  savedIds,
  onModeChange,
  onExpand,
  onOpenTrip,
  onToggleLike,
  onToggleSave,
}: {
  trips: FeedTrip[];
  // The courses in explore's 전체 order (by the person's taste), for 전체 in the list.
  tasteOrder: FeedTrip[];
  followingHandles: string[];
  showFollowing: boolean;
  mode: TrendSheetMode;
  // While the search box above is in use the sheet steps out of the way.
  hidden: boolean;
  // null = no entrance (coming back from explore, where the sheet folds down from the full screen instead). Read once,
  // when the sheet appears: a later change must not restart the entrance (it made the sheet vanish and slide in again).
  enterDelayMs: number | null;
  // Mounted open on the way back from explore: fold down to peek with the photos flying back into the row.
  unfoldOnMount: boolean;
  // The chosen ranking lives with the app shell: it survives the trip to explore and back (the sheet is remounted).
  sort: HomeBrowseSort;
  onSortChange: (sort: HomeBrowseSort) => void;
  likedIds: Set<string>;
  savedIds: Set<string>;
  onModeChange: (mode: TrendSheetMode) => void;
  // The sheet has opened all the way: the explore tab takes over (same order).
  onExpand: (sort: HomeBrowseSort) => void;
  onOpenTrip: (trip: FeedTrip, origin?: DOMRect, photo?: DOMRect) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
}) {
  const t = useT();
  const { locale } = useLocale();
  const activeSort = sort === "following" && !showFollowing ? "live" : sort;
  const isOpen = mode === "open";
  const showsList = mode === "half" || mode === "open";
  const [entranceDelay] = useState(enterDelayMs);

  // Exactly the explore tab's order for the same sort (its comparators), so the list here and the real tab show the
  // same cards in the same places (the row too).
  const exploreOrder = useMemo(() => {
    if (activeSort === "all") {
      return tasteOrder;
    }
    if (activeSort === "following") {
      const followed = new Set(followingHandles);
      return trips
        .filter((trip) => followed.has(trip.authorHandle))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.id.localeCompare(a.id));
    }
    if (activeSort === "weekly") {
      return [...trips].sort((a, b) => b.rankScore - a.rankScore || b.likes + b.saved - (a.likes + a.saved));
    }
    return [...trips].sort((a, b) => b.likes + b.saved + b.comments - (a.likes + a.saved + a.comments));
  }, [trips, tasteOrder, followingHandles, activeSort]);
  // The row shows the live ranking only (no 실시간 / 주간 tabs, so the photos have the room): whatever explore ended on,
  // back to live once the sheet is down there again.
  useEffect(() => {
    if (activeSort !== "live" && (mode === "peek" || mode === "tucked")) {
      onSortChange("live");
    }
  }, [activeSort, mode, onSortChange]);
  // The row is the same ranking as the list (your own courses included), so 1, 2, 3 match when the sheet opens.
  const ordered = exploreOrder;

  const sheetRef = useRef<HTMLElement>(null);
  const rowFaceRef = useRef<HTMLDivElement>(null);
  const listFaceRef = useRef<HTMLDivElement>(null);
  const morphLayerRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // ---- tab change: the row's cards glide to their new places, newcomers rise in ---------------------------
  const rowLeftsRef = useRef<Map<string, number> | null>(null);
  function chooseSort(next: HomeBrowseSort) {
    if (next === activeSort) {
      return;
    }
    const before = new Map<string, number>();
    rowFaceRef.current?.querySelectorAll<HTMLElement>("[data-row-trip]").forEach((card) => {
      before.set(card.dataset.rowTrip ?? "", card.getBoundingClientRect().left);
    });
    rowLeftsRef.current = before;
    onSortChange(next);
  }
  useLayoutEffect(() => {
    const before = rowLeftsRef.current;
    rowLeftsRef.current = null;
    if (!before || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let newcomer = 0;
    rowFaceRef.current?.querySelectorAll<HTMLElement>("[data-row-trip]").forEach((card, index) => {
      const was = before.get(card.dataset.rowTrip ?? "");
      if (was !== undefined) {
        const dx = was - card.getBoundingClientRect().left;
        if (Math.abs(dx) > 1) {
          // Moved: it glides from its old place to the new one.
          card.animate([{ transform: `translateX(${dx}px)` }, { transform: "translateX(0)" }], {
            duration: 480,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          });
        } else if (index < 5) {
          // Same place: a small wave along the row, so the switch always reads as a change.
          card.animate(
            [
              { transform: "translateY(0)", opacity: 1 },
              { transform: "translateY(10px)", opacity: 0.55, offset: 0.4 },
              { transform: "translateY(0)", opacity: 1 },
            ],
            { duration: 420, delay: 45 * index, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          );
        }
      } else if (index < 4) {
        card.animate(
          [
            { opacity: 0, transform: "translateY(16px) scale(0.92)" },
            { opacity: 1, transform: "translateY(0) scale(1)" },
          ],
          { duration: 400, delay: 50 * newcomer++, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        );
      }
      card
        .querySelector<HTMLElement>("[data-rank]")
        ?.animate([{ transform: "scale(0.5)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 380, delay: 80 });
    });
  }, [activeSort]);

  // ---- the morph between the row and the list -------------------------------------------------------------
  const [morphItems, setMorphItems] = useState<MorphItem[]>([]);
  const geometryRef = useRef<MorphGeometry[]>([]);
  const titleGeometryRef = useRef<TitleGeometry | null>(null);
  const tabsGeometryRef = useRef<TabsGeometry | null>(null);
  // The sheet's top while a finger holds it (null otherwise).
  const dragTopRef = useRef<number | null>(null);
  const frameRequestRef = useRef<number | null>(null);
  // Same for the way back from explore (open -> peek).
  const foldPendingRef = useRef(false);
  // A wheel turned on the row at peek opens with the photos flying, like a drag (they are measured first).
  const wheelOpenRef = useRef(false);

  // The resting tops (in the frame) of each state.
  function stateTops() {
    const frame = sheetRef.current?.offsetParent as HTMLElement | null;
    const height = frame?.clientHeight ?? window.innerHeight;
    return { tucked: height - TUCKED_PX, peek: height - peekPx(), half: Math.round(height * HALF_RATIO), open: 0 };
  }

  // Where each visible row photo is, and where it lands in the list (the list face is always rendered, hidden, so its
  // places can be measured). Only from peek, where the row is where it rests.
  function measureMorph(): MorphItem[] {
    const sheet = sheetRef.current;
    const frame = sheet?.offsetParent as HTMLElement | null;
    if (!sheet || !frame) {
      return [];
    }
    const frameBox = frame.getBoundingClientRect();
    const sheetBox = sheet.getBoundingClientRect();
    const items: MorphItem[] = [];
    const geometry: MorphGeometry[] = [];
    for (const card of rowFaceRef.current?.querySelectorAll<HTMLElement>("[data-row-trip]") ?? []) {
      if (items.length >= MORPH_COUNT) break;
      const id = card.dataset.rowTrip ?? "";
      const img = card.querySelector("img");
      const target = listFaceRef.current?.querySelector<HTMLElement>(`[data-trip-id="${CSS.escape(id)}"] [data-trip-cover] img`);
      if (!img || !target || !img.currentSrc) continue;
      const from = img.getBoundingClientRect();
      if (from.right < frameBox.left + 4 || from.left > frameBox.right - 4) continue; // scrolled out of the row
      if (from.width < 8) continue; // not laid out
      const to = target.getBoundingClientRect();
      const rankEl = card.querySelector<HTMLElement>("[data-rank]");
      const rowBadge = rankEl?.getBoundingClientRect();
      const listBadge = target.parentElement?.querySelector<HTMLElement>("span.absolute")?.getBoundingClientRect();
      geometry.push({
        id,
        // The row photo as it sits when the sheet rests at peek (measured from any state: the row rides with the sheet).
        from: { left: from.left - frameBox.left, top: from.top - sheetBox.top + stateTops().peek, width: from.width, height: from.height },
        to: { left: to.left - frameBox.left, top: to.top - sheetBox.top, width: to.width, height: to.height },
        fromBadge: rowBadge ? { x: rowBadge.left - from.left, y: rowBadge.top - from.top } : { x: 8, y: 8 },
        toBadge: listBadge ? { x: listBadge.left - to.left, y: listBadge.top - to.top } : { x: -4, y: to.height - 20 },
      });
      items.push({ id, src: img.currentSrc, rank: rankEl?.textContent ? Number(rankEl.textContent) : null });
    }
    geometryRef.current = geometry;
    // The title rides along with the photos.
    const rowTitle = rowFaceRef.current?.querySelector<HTMLElement>("[data-trend-title]");
    const listTitle = listFaceRef.current?.querySelector<HTMLElement>("[data-trend-title]");
    if (rowTitle && listTitle && items.length > 0) {
      const a = rowTitle.getBoundingClientRect();
      const b = listTitle.getBoundingClientRect();
      titleGeometryRef.current = {
        from: { left: a.left - frameBox.left, top: a.top - sheetBox.top + stateTops().peek, size: parseFloat(getComputedStyle(rowTitle).fontSize) },
        to: { left: b.left - frameBox.left, top: b.top - sheetBox.top, size: parseFloat(getComputedStyle(listTitle).fontSize) },
      };
    } else {
      titleGeometryRef.current = null;
    }
    // So do the tabs.
    const readShape = (holder: Element | null | undefined, long: boolean): TabsShape | null => {
      const list = holder?.querySelector<HTMLElement>('[role="tablist"]');
      if (!list) return null;
      const rel = (r: DOMRect): Box => ({ left: r.left - frameBox.left, top: r.top - sheetBox.top, width: r.width, height: r.height });
      const buttons: Record<string, Box> = {};
      for (const button of list.querySelectorAll<HTMLElement>("[data-value]")) {
        const r = button.getBoundingClientRect();
        const track = list.getBoundingClientRect();
        // The highlight's box for this option (it spans the track's height inside its padding).
        buttons[button.dataset.value ?? ""] = { left: r.left - frameBox.left, top: track.top - sheetBox.top + 4, width: r.width, height: track.height - 8 };
      }
      return { track: rel(list.getBoundingClientRect()), buttons, font: parseFloat(getComputedStyle(list).fontSize), long };
    };
    const measuredRow = readShape(rowFaceRef.current?.querySelector("[data-trend-tabs]"), false);
    const listShape = readShape(listFaceRef.current?.querySelector("[data-trend-tabs]"), true);
    // No tabs in the row: start from a narrower copy of the list's bar, just under the row's title (where the photos begin).
    const rowTitleBox = rowFaceRef.current?.querySelector<HTMLElement>("[data-trend-title]")?.getBoundingClientRect();
    const grownFrom = (shape: TabsShape): TabsShape => {
      const top = (rowTitleBox ? rowTitleBox.bottom - sheetBox.top : shape.track.top) + 8;
      const center = shape.track.left + shape.track.width / 2;
      const k = 0.72;
      const move = (box: Box): Box => ({ left: center + (box.left - center) * k, top: top + (box.top - shape.track.top), width: box.width * k, height: box.height });
      const buttons: Record<string, Box> = {};
      for (const [value, box] of Object.entries(shape.buttons)) buttons[value] = move(box);
      return { track: move(shape.track), buttons, font: shape.font * 0.85, long: shape.long };
    };
    const rowShape = measuredRow ?? (listShape ? grownFrom(listShape) : null);
    tabsGeometryRef.current =
      rowShape && listShape && items.length > 0 ? { row: rowShape, list: listShape, grow: measuredRow === null } : null;
    return items;
  }

  // Places the photos for a sheet whose top is at `sheetTop`: between peek and half they travel in proportion (the row
  // rides up with the sheet while they leave it); above half they ride with the sheet in their list places.
  // Only transforms and opacity change from frame to frame (each element is drawn once at its landing size and scaled),
  // so the finger never waits on the page being laid out again.
  function placeMorph(sheetTop: number) {
    const tops = stateTops();
    const progress = Math.min(1, Math.max(0, (tops.peek - sheetTop) / Math.max(1, tops.peek - tops.half)));
    const rise = sheetTop - tops.peek;
    for (const g of geometryRef.current) {
      const el = morphLayerRef.current?.querySelector<HTMLElement>(`[data-morph="${CSS.escape(g.id)}"]`);
      if (!el) continue;
      if (el.dataset.sized !== "1") {
        el.style.width = `${g.to.width}px`;
        el.style.height = `${g.to.height}px`;
        el.dataset.sized = "1";
      }
      const scale = lerp(g.from.width, g.to.width, progress) / g.to.width;
      const left = lerp(g.from.left, g.to.left, progress);
      const top = lerp(g.from.top + rise, sheetTop + g.to.top, progress);
      el.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${scale})`;
      const badge = el.querySelector<HTMLElement>("[data-morph-badge]");
      if (badge) {
        // Inside the scaled photo: placed in its units and scaled back, so the circle keeps its size.
        const bx = lerp(g.fromBadge.x, g.toBadge.x, progress) / scale;
        const by = lerp(g.fromBadge.y, g.toBadge.y, progress) / scale;
        badge.style.transform = `translate3d(${bx}px, ${by}px, 0) scale(${1 / scale})`;
      }
    }
    const title = titleGeometryRef.current;
    const titleEl = morphLayerRef.current?.querySelector<HTMLElement>("[data-morph-title]");
    if (title && titleEl) {
      if (titleEl.dataset.sized !== "1") {
        titleEl.style.fontSize = `${title.to.size}px`;
        titleEl.dataset.sized = "1";
      }
      // Lands straight in explore's place beside the back button (the list face has it there from half on).
      const left = lerp(title.from.left, title.to.left, progress);
      const top = lerp(title.from.top + rise, sheetTop + title.to.top, progress);
      const scale = lerp(title.from.size, title.to.size, progress) / title.to.size;
      titleEl.style.transform = `translate3d(${left}px, ${top}px, 0) scale(${scale})`;
      titleEl.style.visibility = "visible";
    }
    const tabs = tabsGeometryRef.current;
    const tabsEl = morphLayerRef.current?.querySelector<HTMLElement>("[data-morph-tabs]");
    if (tabs && tabsEl) {
      // Row's small tabs -> explore's tabs on the way to half (above half they ride with the sheet as they are).
      const [a, b, p] = [tabs.row, tabs.list, progress];
      const place = (el: HTMLElement | null, box: Box) => {
        if (!el) return;
        el.style.transform = `translate3d(${box.left}px, ${box.top + sheetTop}px, 0)`;
        el.style.width = `${box.width}px`;
        el.style.height = `${box.height}px`;
      };
      place(tabsEl.querySelector<HTMLElement>("[data-morph-track]"), mixBox(a.track, b.track, p));
      const pill = tabBox(a, activeSort).box;
      place(tabsEl.querySelector<HTMLElement>("[data-morph-pill]"), mixBox(pill, tabBox(b, activeSort).box, p));
      const font = lerp(a.font, b.font, p) / TAB_BASE_FONT;
      const long = lerp(a.long ? 1 : 0, b.long ? 1 : 0, p);
      for (const label of tabsEl.querySelectorAll<HTMLElement>("[data-morph-label]")) {
        const value = label.dataset.morphLabel ?? "";
        const from = tabBox(a, value);
        const to = tabBox(b, value);
        const box = mixBox(from.box, to.box, p);
        const shown = lerp(from.shown, to.shown, p);
        label.style.transform = `translate3d(${box.left + box.width / 2}px, ${box.top + box.height / 2 + sheetTop}px, 0) scale(${font * (0.6 + 0.4 * shown)})`;
        label.style.opacity = String(shown);
        const [shortText, longText] = label.querySelectorAll<HTMLElement>("[data-morph-text]");
        // One after the other (overlapped, "실시간" over "실시간 랭킹" read as a smudge).
        if (shortText) shortText.style.opacity = String(Math.max(0, 1 - long * 2));
        if (longText) longText.style.opacity = String(Math.max(0, long * 2 - 1));
      }
      tabsEl.style.visibility = "visible";
      // Growing out of the row: it fades in over the first part of the way.
      tabsEl.style.opacity = tabs.grow ? String(Math.min(1, p * 1.8)) : "";
    }
    // The screen behind frosts over as the sheet rises (fully by half).
    if (backdropRef.current) {
      backdropRef.current.style.opacity = String(Math.min(1, Math.max(0, (tops.peek - sheetTop) / Math.max(1, tops.peek - tops.half))));
    }
    // The row face hands over to the list face as the photos travel.
    if (rowFaceRef.current) rowFaceRef.current.style.opacity = String(Math.max(0, 1 - progress * 1.8));
    if (listFaceRef.current) listFaceRef.current.style.opacity = String(Math.min(1, Math.max(0, progress * 1.6 - 0.5)));
  }

  function clearInlineMotion() {
    for (const face of [rowFaceRef.current, listFaceRef.current, backdropRef.current]) {
      if (face) face.style.opacity = "";
    }
  }

  // Lets the sheet and the photos glide to a resting state, then leaves the layout to the state's classes.
  function settleTo(target: TrendSheetMode) {
    if (frameRequestRef.current !== null) {
      window.cancelAnimationFrame(frameRequestRef.current);
      frameRequestRef.current = null;
    }
    const sheet = sheetRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasMorph = geometryRef.current.length > 0 && !reduce;
    if (sheet) {
      sheet.classList.remove("trend-sheet--dragging");
      sheet.style.transform = "";
    }
    if (hasMorph) {
      morphLayerRef.current?.classList.add("trend-morph--settling");
      for (const face of [rowFaceRef.current, listFaceRef.current, backdropRef.current]) face?.classList.add("trend-face--settling");
      const tops = stateTops();
      placeMorph(tops[target]);
    }
    onModeChange(target);
    if (target === "open") {
      window.setTimeout(() => onExpand(activeSort), reduce ? 0 : TREND_HANDOVER_MS);
    }
    window.setTimeout(
      () => {
        morphLayerRef.current?.classList.remove("trend-morph--settling");
        for (const face of [rowFaceRef.current, listFaceRef.current, backdropRef.current]) face?.classList.remove("trend-face--settling");
        geometryRef.current = [];
        titleGeometryRef.current = null;
        tabsGeometryRef.current = null;
        setMorphItems([]);
        clearInlineMotion();
      },
      // Opening: the travelling pieces stay until the explore tab has taken over (its tabs then show the same choice).
      hasMorph ? (target === "open" ? TREND_HANDOVER_MS + 60 : SETTLE_MS) : 0,
    );
  }

  // Placed as soon as they exist (before the first paint), so a photo never shows at the frame's corner.
  useLayoutEffect(() => {
    if (morphItems.length === 0) {
      return;
    }
    if (foldPendingRef.current) {
      // Start at the list places of the full-screen sheet, then fly back into the row.
      foldPendingRef.current = false;
      placeMorph(stateTops().open);
      morphLayerRef.current?.getBoundingClientRect();
      settleTo("peek");
      return;
    }
    if (wheelOpenRef.current) {
      wheelOpenRef.current = false;
      placeMorph(stateTops().peek);
      morphLayerRef.current?.getBoundingClientRect();
      settleTo("open");
      return;
    }
    placeMorph(dragTopRef.current ?? stateTops().peek);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [morphItems]);

  // Mounted open on the way back from explore: the opening played backwards.
  useLayoutEffect(() => {
    if (!unfoldOnMount) {
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = reduce ? [] : measureMorph();
    if (items.length > 0) {
      foldPendingRef.current = true;
      // The photos have to exist before the fold can start: one extra render, on purpose.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMorphItems(items);
    } else {
      sheetRef.current?.getBoundingClientRect();
      settleTo("peek");
    }
    // Once, when the sheet appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- dragging -------------------------------------------------------------------------------------------
  // The handle row (row face) and the top of the list face can be dragged. The sheet follows the finger (written straight
  // onto the element: no React render per frame) and, between peek and half, so do the photos.
  const dragRef = useRef<{
    startY: number;
    startTop: number;
    lastY: number;
    lastT: number;
    velocity: number;
    pointerId: number;
    moved: boolean;
    // Started on the list (half): the cards must stay tappable, so the pointer is only captured once it moves, and a
    // tap does not fold the sheet.
    fromList?: boolean;
    startX?: number;
  } | null>(null);
  function currentTop() {
    if (dragTopRef.current !== null) return dragTopRef.current;
    const sheet = sheetRef.current;
    return sheet ? new DOMMatrixReadOnly(getComputedStyle(sheet).transform).m42 : 0;
  }

  function onHandleDown(event: ReactPointerEvent<HTMLElement>) {
    if (isOpen) {
      return;
    }
    const now = performance.now();
    dragRef.current = { startY: event.clientY, startTop: currentTop(), lastY: event.clientY, lastT: now, velocity: 0, pointerId: event.pointerId, moved: false };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // capture is a nicety (keeps the drag going outside the handle)
    }
  }

  function onHandleMove(event: ReactPointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    const sheet = sheetRef.current;
    if (!drag || !sheet || drag.pointerId !== event.pointerId) {
      return;
    }
    const now = performance.now();
    drag.velocity = (event.clientY - drag.lastY) / Math.max(1, now - drag.lastT);
    drag.lastY = event.clientY;
    drag.lastT = now;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      // On the cards: a sideways swipe is the row's own scrolling, not the sheet's.
      if (drag.fromList && drag.startX !== undefined && Math.abs(event.clientX - drag.startX) > Math.max(5, Math.abs(dy))) {
        dragRef.current = null;
        return;
      }
      if (Math.abs(dy) < 5) return;
      drag.moved = true;
      if (drag.fromList) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // capture is a nicety
        }
      }
      sheet.classList.add("trend-sheet--dragging");
      // Pulled up from peek: the photos join in (measured where they rest). Pulled down, the row simply goes down.
      if (mode === "peek" && dy < 0 && geometryRef.current.length === 0) {
        const items = measureMorph();
        if (items.length > 0) setMorphItems(items);
      }
    }
    const tops = stateTops();
    // Free between tucked and the top of the screen; beyond either it gives way less and less.
    let top = drag.startTop + dy;
    if (top > tops.tucked) top = tops.tucked + (top - tops.tucked) * 0.2;
    if (top < 0) top *= 0.2;
    dragTopRef.current = top;
    // At most one update per frame (pointer events can come faster than the screen refreshes).
    if (frameRequestRef.current === null) {
      frameRequestRef.current = window.requestAnimationFrame(() => {
        frameRequestRef.current = null;
        const latest = dragTopRef.current;
        const current = sheetRef.current;
        if (latest === null || !current) return;
        current.style.transform = `translate3d(0, ${latest}px, 0)`;
        if (geometryRef.current.length > 0) {
          placeMorph(latest);
        } else if (backdropRef.current) {
          backdropRef.current.style.opacity = String(Math.min(1, Math.max(0, (tops.peek - latest) / Math.max(1, tops.peek - tops.half))));
        }
      });
    }
  }

  function onHandleUp(event: ReactPointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.pointerId !== event.pointerId) {
      dragTopRef.current = null;
      return;
    }
    if (!drag.moved) {
      dragTopRef.current = null;
      // A tap on a card is the card's (it opens the course).
      if (drag.fromList) return;
      // A tap on the handle opens it a step: tucked -> peek, peek -> all the way open; open, back down to peek.
      // settleTo, not onModeChange: opening has to hand over to the explore screen the way a drag does (else it is a list with
      // a dead Back button).
      if (mode === "peek") {
        openFromPeek();
      } else {
        settleTo("peek");
      }
      return;
    }
    // Where a flick would carry the sheet, then the nearest resting state to that. Pushed up from the cards (like
    // scrolling them), it opens all the way.
    const tops = stateTops();
    const released = dragTopRef.current ?? currentTop();
    const projected = released + drag.velocity * 180;
    let target: TrendSheetMode = "peek";
    let best = Infinity;
    for (const name of ["tucked", "peek", "half", "open"] as const) {
      const distance = Math.abs(projected - tops[name]);
      if (distance < best) {
        best = distance;
        target = name;
      }
    }
    if (drag.fromList && released < drag.startTop - 24 && drag.velocity <= 0.2) {
      target = "open";
    }
    // Half is not a place to stop: let go there and the sheet opens all the way.
    if (target === "half") {
      target = "open";
    }
    dragTopRef.current = null;
    settleTo(target);
  }

  function onHandleCancel() {
    const drag = dragRef.current;
    dragRef.current = null;
    dragTopRef.current = null;
    if (drag?.moved) {
      settleTo(mode);
    }
  }

  const dragHandlers = {
    onPointerCancel: onHandleCancel,
    onPointerDown: onHandleDown,
    onPointerMove: onHandleMove,
    onPointerUp: onHandleUp,
  };

  // The cards move the sheet too, as if they were scrolled (the row's cards at peek, the list at half): pushed up the
  // sheet opens into the full screen (where the real explore list scrolls on), pulled down it folds. A mouse wheel
  // does the same.
  function onContentDown(event: ReactPointerEvent<HTMLElement>, only: TrendSheetMode) {
    if (mode !== only) return;
    const now = performance.now();
    dragRef.current = {
      startY: event.clientY,
      startX: event.clientX,
      startTop: currentTop(),
      lastY: event.clientY,
      lastT: now,
      velocity: 0,
      pointerId: event.pointerId,
      moved: false,
      fromList: true,
    };
  }
  const rowContentHandlers = {
    onPointerCancel: onHandleCancel,
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => onContentDown(event, "peek"),
    onPointerMove: onHandleMove,
    onPointerUp: onHandleUp,
  };
  const listContentHandlers = {
    onPointerCancel: onHandleCancel,
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => onContentDown(event, "half"),
    onPointerMove: onHandleMove,
    onPointerUp: onHandleUp,
  };
  // Opening from peek without a drag (a wheel turn, a tap on the handle): the photos are measured, drawn, then fly to the list
  // the way they do when the sheet is pulled up.
  function openFromPeek() {
    const items = geometryRef.current.length === 0 ? measureMorph() : [];
    if (items.length > 0) {
      wheelOpenRef.current = true;
      setMorphItems(items);
    } else {
      settleTo("open");
    }
  }

  const wheelLockRef = useRef(0);
  function onContentWheel(event: ReactWheelEvent<HTMLElement>) {
    if (Math.abs(event.deltaY) < 8 || performance.now() < wheelLockRef.current) return;
    if (mode === "half") {
      wheelLockRef.current = performance.now() + 700;
      settleTo(event.deltaY > 0 ? "open" : "peek");
    } else if (mode === "peek" && event.deltaY > 0) {
      wheelLockRef.current = performance.now() + 900;
      openFromPeek();
    }
  }

  // Not on the first screen's sheet any more (folded down from outside): no stray photos.
  useEffect(() => {
    if (mode === "tucked" && morphItems.length > 0 && geometryRef.current.length === 0) {
      setMorphItems([]);
    }
  }, [mode, morphItems.length]);

  const sorts: { value: HomeBrowseSort; label: string }[] = [
    // Short labels in the sheet (실시간 / 주간); the explore tab says "실시간 랭킹 / 주간 랭킹".
    { value: "live", label: t("rankingLiveShort") },
    { value: "weekly", label: t("rankingWeeklyShort") },
    ...(showFollowing ? [{ value: "following" as const, label: t("exploreSortFollowing") }] : []),
  ];
  // The list's tabs are explore's own, word for word (실시간 랭킹 / 전체 / 주간 랭킹 / 팔로잉), at explore's size and place,
  // already at half: nothing changes between half and the full screen.
  const listSorts: { value: HomeBrowseSort; label: string }[] = [
    { value: "live", label: t("rankingLive") },
    { value: "all", label: t("exploreSortAll") },
    { value: "weekly", label: t("rankingWeekly") },
    ...(showFollowing ? [{ value: "following" as const, label: t("exploreSortFollowing") }] : []),
  ];
  const emptyLabel = activeSort === "following" ? t("followingFeedEmpty") : t("exploreEmpty");
  const listTabs = <SlidingTabs fullWidth onChange={chooseSort} options={listSorts} value={activeSort} />;

  return (
    <>
      {/* The first screen blurs and dims behind the sheet as it rises (half: partly, open: fully). Tapping it at half
          folds the sheet back down. */}
      <div
        aria-hidden="true"
        className={cn("trend-backdrop absolute inset-0 z-20", `trend-backdrop--${mode}`)}
        data-hidden={hidden}
        onClick={() => {
          if (mode === "half") onModeChange("peek");
        }}
        ref={backdropRef}
      />
      <section
        aria-labelledby="home-trend-title"
        className={cn("trend-sheet absolute inset-x-0 bottom-0 z-30 flex flex-col", `trend-sheet--${mode}`, entranceDelay === null && "trend-sheet--no-entrance")}
        data-hidden={hidden}
        data-tour="trend-sheet"
        ref={sheetRef}
        style={{ animationDelay: entranceDelay === null ? undefined : `${entranceDelay}ms` }}
      >
        {/* The row face (tucked / peek). */}
        <div
          className={cn("trend-face flex min-h-0 flex-1 flex-col", showsList && "trend-face--away", morphItems.length > 0 && "trend-face--morphing")}
          ref={rowFaceRef}
        >
          <div className="shrink-0 cursor-grab touch-none px-5 active:cursor-grabbing" {...dragHandlers}>
            {/* The same grab handle as the place sheet and the share sheet. */}
            <button aria-label={t(mode === "tucked" || mode === "peek" ? "homeTrendShow" : "homeTrendTuck")} className="flex w-full justify-center pb-3 pt-3" type="button">
              <span className="h-1.5 w-11 rounded-full bg-border-strong" />
            </button>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-strong">
                <CompassIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[1.375rem] font-extrabold leading-7 tracking-tight" data-trend-title id="home-trend-title">
                  {t("homeBrowseTitle")}
                </h2>
                <p className="mt-0.5 truncate text-xs font-semibold text-muted">{t("homeTrendSubtitle")}</p>
              </div>
            </div>
          </div>

          <div
            // touch-pan-x at peek: the row still scrolls sideways under the finger; an up / down swipe is the sheet's.
            className={cn("trend-body flex min-h-0 flex-1 flex-col px-5", mode === "tucked" && "trend-body--tucked", mode === "peek" && "touch-pan-x")}
            onWheel={onContentWheel}
            {...rowContentHandlers}
          >
            <div className="mt-4 shrink-0">
              {ordered.length === 0 ? (
                <p className="ios-row p-5 text-center text-sm text-muted">{emptyLabel}</p>
              ) : (
                <PlaceScroller>
                  {ordered.slice(0, ROW_COUNT).map((trip, index) => {
                    const rawCover = getTripCoverPlace(trip);
                    const cover = rawCover ? localizePlace(rawCover, locale) : undefined;
                    const localized = localizeTrip(trip, locale);
                    return (
                      // self-start: the row stretches its items to the tallest card, and a button centers what is
                      // inside it, so cards with shorter titles used to sit lower than the others.
                      <button
                        className="flex w-32 shrink-0 flex-col self-start text-left transition active:scale-[0.97]"
                        data-row-trip={trip.id}
                        key={trip.id}
                        onClick={(event) =>
                          onOpenTrip(trip, event.currentTarget.getBoundingClientRect(), event.currentTarget.querySelector("img")?.getBoundingClientRect())
                        }
                        type="button"
                      >
                        <span className="trend-row-photo relative block">
                          {trip.coverImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img alt="" className="block h-32 w-32 rounded-2xl bg-surface-muted object-cover" src={trip.coverImage} />
                          ) : cover ? (
                            <PlacePhoto className="h-32 w-32 rounded-2xl" place={cover} />
                          ) : (
                            <span className="block h-32 w-32 rounded-2xl bg-surface-muted" />
                          )}
                          {activeSort !== "following" && (
                            <span
                              className={cn(
                                "absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold text-white ring-2 ring-white/80",
                                index === 0 ? "bg-primary" : "bg-muted",
                              )}
                              data-rank
                            >
                              {index + 1}
                            </span>
                          )}
                        </span>
                        {/* Photos only: the name and numbers are in the list once it opens. */}
                        <span className="sr-only">{localized.title}</span>
                      </button>
                    );
                  })}
                </PlaceScroller>
              )}
            </div>
          </div>
        </div>

        {/* The list face (half / open): the explore screen's top. Always rendered (hidden) so the photos' landing places
            can be measured. From half on its title and tabs are explore's, in explore's places; it has its own handle
            in half and explore's back button once open. */}
        <div
          aria-hidden={!showsList}
          className={cn(
            "trend-explore absolute inset-0 flex flex-col px-5 pb-4",
            // Hidden, it must not catch taps: it lies over the row face.
            showsList ? "trend-explore--in" : "pointer-events-none",
            morphItems.length > 0 && "trend-explore--landing",
          )}
          ref={listFaceRef}
        >
          <span
            className={cn(
              "ios-glass absolute left-4 grid h-11 w-11 place-items-center rounded-full text-muted-strong transition-opacity duration-300 [top:calc(0.75rem+env(safe-area-inset-top))]",
              isOpen ? "opacity-100" : "opacity-0",
            )}
          >
            <ArrowLeftIcon className="h-[1.375rem] w-[1.375rem]" />
          </span>
          <div className="shrink-0 cursor-grab touch-none pt-3 active:cursor-grabbing" {...dragHandlers}>
            <div className={cn("absolute inset-x-0 top-0 flex justify-center pt-3 transition-opacity duration-300", isOpen ? "opacity-0" : "opacity-100")}>
              <span className="h-1.5 w-11 rounded-full bg-border-strong" />
            </div>
            {/* Already where the explore tab has it (beside the back button) from half on: it does not move again. */}
            <div className="flex h-11 items-center pl-14 [margin-top:env(safe-area-inset-top)]">
              <p className="text-2xl font-extrabold tracking-tight" data-trend-title>
                {t("exploreHeading")}
              </p>
            </div>
          </div>
          <div className="relative mx-auto mt-4 h-[3.15rem] w-full max-w-[20rem] shrink-0">
            {/* Explore's tabs, in explore's place, from half on (the travelling tabs turn into them on the way up). */}
            <div className="absolute inset-0" data-trend-tabs>
              {listTabs}
            </div>
          </div>
          {/* touch-none in half: the finger's swipe is the sheet's, not the page's. */}
          <div
            className={cn("mt-4 min-h-0 flex-1 overflow-hidden", mode === "half" && "touch-none")}
            onWheel={onContentWheel}
            {...listContentHandlers}
          >
            <TripFeedList
              emptyLabel={emptyLabel}
              likedIds={likedIds}
              mode={activeSort === "following" || activeSort === "all" ? "explore" : "ranking"}
              onOpenTrip={onOpenTrip}
              onToggleLike={onToggleLike}
              onToggleSave={onToggleSave}
              savedIds={savedIds}
              showDuels={activeSort === "all"}
              trips={exploreOrder.slice(0, LIST_COUNT)}
            />
          </div>
        </div>
      </section>

      {/* Terms and privacy (Google's sign-in verification looks for them on the home page): a strip of their own at the
          very bottom, apart from the sheet, while the sheet rests low. */}
      <div className={cn("trend-legal absolute inset-x-0 bottom-0 z-[35] flex items-center justify-center", (showsList || hidden) && "trend-legal--away")}>
        <LegalLinks />
      </div>

      {/* The photos in transit (with their rank circles), in the frame's coordinates. */}
      {morphItems.length > 0 && (
        <div aria-hidden="true" className="trend-morph pointer-events-none absolute inset-0 z-40 overflow-hidden" ref={morphLayerRef}>
          {/* The tabs in transit, in pieces (track, highlight, labels) so they can change shape: the real ones wait at
              both ends. Invisible until placed. */}
          <div className="invisible absolute inset-0" data-morph-tabs>
            <span className="ios-glass absolute left-0 top-0 rounded-full" data-morph-track />
            <span className="absolute left-0 top-0 rounded-full bg-primary" data-morph-pill />
            {TAB_VALUES.filter((value) => value !== "following" || showFollowing).map((value) => (
              <span
                className={cn(
                  "absolute left-0 top-0 whitespace-nowrap font-extrabold text-[0.9375rem]",
                  value === activeSort ? "text-white" : "text-muted-strong",
                )}
                data-morph-label={value}
                key={value}
              >
                <span className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center">
                  <span className="col-start-1 row-start-1" data-morph-text>
                    {sorts.find((entry) => entry.value === value)?.label ?? t("exploreSortAll")}
                  </span>
                  <span className="col-start-1 row-start-1" data-morph-text>
                    {listSorts.find((entry) => entry.value === value)?.label}
                  </span>
                </span>
              </span>
            ))}
          </div>
          {/* Invisible until placed (placeMorph shows it when the title is travelling too). */}
          <span className="invisible absolute left-0 top-0 origin-top-left whitespace-nowrap font-extrabold leading-7 tracking-tight text-foreground" data-morph-title>
            {t("homeBrowseTitle")}
          </span>
          {morphItems.map((item) => (
            <div className="trend-morph-photo absolute left-0 top-0 origin-top-left" data-morph={item.id} key={item.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="block h-full w-full rounded-2xl object-cover shadow-[0_8px_20px_rgba(15,23,42,0.18)]" src={item.src} />
              {item.rank !== null && (
                <span
                  className={cn(
                    "absolute left-0 top-0 grid h-6 w-6 origin-top-left place-items-center rounded-full text-xs font-extrabold text-white ring-2 ring-white/80",
                    item.rank === 1 ? "bg-primary" : "bg-muted",
                  )}
                  data-morph-badge
                >
                  {item.rank}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
