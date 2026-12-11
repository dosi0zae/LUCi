"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeftIcon,
  BookmarkIcon,
  CommentIcon,
  CloseIcon,
  DownloadIcon,
  HeartIcon,
  LinkIcon,
  MapPlusIcon,
  MoreIcon,
  ShareIcon,
  TrashIcon,
  ImageIcon,
} from "@/components/layout/app-icons";
import { BrandTile, type BrandTileName } from "@/features/mobile/brand-icons";
import { categoryText } from "@/features/mobile/custom-places";
import { ConstellationCard } from "@/features/mobile/constellation-card";
import { MyBadge, ProfileAvatar, SampleBadge, hasAuthorAvatar } from "@/features/mobile/my-badge";
import { buildCoursePreviewImageUrl, buildCourseShareUrl, requestShortShareUrl, shareOrigin } from "@/features/mobile/course-share";
import { placeSubtitle } from "@/features/mobile/dining-tags";
import { shareToKakaoTalk } from "@/features/mobile/kakao-share";
import { buildFacebookShareUrl, buildLineShareUrl, buildTwitterShareUrl, buildWhatsAppShareUrl } from "@/features/mobile/sns-share";
import { PopOnActive } from "@/features/mobile/motion";
import { PhotoLightbox, PlacePhotoThumb } from "@/features/mobile/place-photo";
import { PlaceSheet } from "@/features/mobile/place-sheet";
import { useSheetDismiss } from "@/features/mobile/use-sheet-dismiss";
import {
  getPlacesByIds,
  getTotalMinutes,
  localizePlace,
  localizeTrip,
  type FeedTrip,
  type MobilePlace,
  type TripComment,
  getTripCoverPlace,
  getPlaceById,
  getPlaceImageUrl,
} from "@/features/mobile/mobile-data";
import { useCategoryLabel, useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import type { TranslationKey } from "@/features/mobile/i18n/translations";
import { MENU_ROW, menuIcon, menuRowTone } from "@/features/mobile/menu-styles";
import { Toast } from "@/features/mobile/toast";
import { SimilarCourses } from "@/features/mobile/similar-courses";
import { checkOpen, seoulToday, type OpenStatus } from "@/features/mobile/open-check";
import { VISIBILITY_LABEL_KEYS, VisibilityMenuItems } from "@/features/mobile/visibility-menu";
import { cn } from "@/lib/utils";

// The detail sheet's floating action buttons: round, on the same white surface as the map
// controls; the pressed/active state fills with the primary color.
// Messages that say something could not be done: shown with an (i) instead of the tick.
const NOTICE_KEYS: TranslationKey[] = ["shareLinkFailed", "shareImageFailed", "shareImageNeedsTwo", "kakaoShareFailed"];

const FLOAT_BUTTON = "grid h-14 w-14 place-items-center rounded-full active:scale-95";
const FLOAT_BUTTON_IDLE = "ios-glass text-foreground";
const FLOAT_BUTTON_ACTIVE = "ios-btn-on shadow-[0_8px_24px_rgba(47,111,228,0.4)]";

// Where the card this screen grew out of sat, as distances in px from each edge of the app frame.
export type DetailOrigin = { top: number; right: number; bottom: number; left: number };

type TripDetailSheetProps = {
  trip: FeedTrip;
  origin?: DetailOrigin | null;
  // The on-screen rectangle of the card's photo: the cover photo here grows out of it.
  photoFrom?: DOMRect | null;
  comments: TripComment[];
  // False when comments go to the database and the person is not signed in: a hint shows instead of the box.
  canComment?: boolean;
  commentError?: string | null;
  isLiked: boolean;
  isSaved: boolean;
  onAddComment: (text: string) => void;
  // Set when comments come from the database: the person's own comments get a delete button.
  onDeleteComment?: (commentId: string) => void;
  onClose: () => void;
  onDelete: (id: string) => void;
  // Your own course: change who can see it (from the ⋯ menu).
  onSetVisibility: (id: string, visibility: FeedTrip["visibility"]) => void;
  onLoadToChain: (trip: FeedTrip) => void;
  // `from`: the picture that was tapped, so it can fly to their profile.
  onOpenAuthor: (handle: string, from?: HTMLElement) => void;
  // Your own picture in the top-right corner of your course: to your profile.
  // Gets the picture that was tapped, so it can fly to the profile.
  onOpenMyProfile?: (from: HTMLElement) => void;
  onSetCover: (tripId: string, placeId: string) => void;
  // Tapping a spot opens its place sheet, which can bookmark it or add it to the user's course.
  bookmarkedPlaceIds: Set<string>;
  chainIds: string[];
  onAddPlaceComment: (placeId: string, text: string) => void;
  onAddPlaceToChain: (place: MobilePlace) => void;
  onToggleBookmarkPlace: (id: string) => void;
  placeComments: Record<string, TripComment[]>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  // "비슷한 코스" under the stops (similar-courses.tsx); tapping one opens it in place of this one.
  similarTrips?: FeedTrip[];
  onOpenTrip?: (trip: FeedTrip) => void;
  // Given for your own and saved courses: each stop is checked against today's hours and a closed one says so.
  checkTodayHours?: boolean;
};

const visibilityLabelKey: Record<FeedTrip["visibility"], TranslationKey> = {
  public: "visibilityPublic",
  link: "visibilityLink",
  private: "visibilityPrivate",
};

const CARD_SIZE = 1080;
const CARD_PADDING = 110;
const CARD_ROUTE_TOP = 480;
const CARD_ROUTE_HEIGHT = 380;

// tripchain-logo.svg's own viewBox (0 0 333.18 314.77) — used to size the watermark by
// its real aspect ratio instead of stretching it into a fixed box.
const LOGO_ASPECT = 333.18 / 314.77;
const LOGO_TARGET_HEIGHT = 70;
const LOGO_TARGET_RIGHT = 990;
const LOGO_TARGET_TOP = 925;

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// Single uniform scale (not one scale per axis) plus a cos(latitude) correction on
// longitude, so the route's shape matches the real map instead of being stretched to
// fill the card. Mirrors the projection in constellation-card.tsx.
function getCardPoints(places: MobilePlace[]) {
  const lats = places.map((place) => place.lat);
  const lngs = places.map((place) => place.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const lngCorrection = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));

  const latRange = maxLat - minLat || 0.0005;
  const lngRange = (maxLng - minLng) * lngCorrection || 0.0005;

  const availableWidth = CARD_SIZE - CARD_PADDING * 2;
  const scale = Math.min(availableWidth / lngRange, CARD_ROUTE_HEIGHT / latRange);

  const contentWidth = lngRange * scale;
  const contentHeight = latRange * scale;
  const offsetX = CARD_PADDING + (availableWidth - contentWidth) / 2;
  const offsetY = CARD_ROUTE_TOP + (CARD_ROUTE_HEIGHT - contentHeight) / 2;

  return places.map((place, index) => ({
    label: String(index + 1),
    x: offsetX + (place.lng - minLng) * lngCorrection * scale,
    y: offsetY + contentHeight - (place.lat - minLat) * scale,
  }));
}

export function TripDetailSheet({
  origin,
  photoFrom,
  comments,
  canComment = true,
  commentError,
  isLiked,
  isSaved,
  onAddComment,
  onDeleteComment,
  onClose,
  onDelete,
  onSetVisibility,
  onLoadToChain,
  onOpenAuthor,
  onOpenMyProfile,
  onSetCover,
  bookmarkedPlaceIds,
  chainIds,
  onAddPlaceComment,
  onAddPlaceToChain,
  onToggleBookmarkPlace,
  placeComments,
  onToggleLike,
  onToggleSave,
  onOpenTrip,
  similarTrips,
  checkTodayHours = false,
  trip,
}: TripDetailSheetProps) {
  const t = useT();
  const categoryLabel = useCategoryLabel();
  const { locale } = useLocale();
  const [shareMessage, setShareMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const commentsRef = useRef<HTMLDivElement>(null);
  // Another course opened in place (비슷한 코스) starts at its top.
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [trip.id]);
  const [commentDraft, setCommentDraft] = useState("");
  // The stop whose photo is open full-size.
  const [photoPlaceId, setPhotoPlaceId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  // Dragging in from the left edge slides the screen away (like the system back swipe).
  const [edgeDrag, setEdgeDrag] = useState<{ x: number; active: boolean; gone: boolean }>({ x: 0, active: false, gone: false });
  const edgeStartRef = useRef<{ x: number; t: number; v: number; lastX: number } | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const selectedPlace = selectedPlaceId ? getPlaceById(selectedPlaceId) : undefined;
  const coverPlaceId = getTripCoverPlace(trip)?.id;
  const coverSrc = trip.coverImage ?? (coverPlaceId ? getPlaceImageUrl(coverPlaceId) : null);
  const [coverFailed, setCoverFailed] = useState(false);
  const coverRef = useRef<HTMLDivElement>(null);

  // Shared photo: the cover starts exactly over the card's photo (same size, same crop shape) and
  // eases to its place at the top while the screen opens around it.
  useLayoutEffect(() => {
    const cover = coverRef.current;
    if (!cover || !photoFrom || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const to = cover.getBoundingClientRect();
    if (to.width === 0 || photoFrom.width === 0) {
      return;
    }
    // One uniform scale that makes the cover at least as big as the card's photo, then a clip that crops
    // it to the card photo's own shape (a square thumbnail out of a wide cover).
    const scale = Math.max(photoFrom.width / to.width, photoFrom.height / to.height);
    const dx = photoFrom.left + photoFrom.width / 2 - (to.left + to.width / 2);
    const dy = photoFrom.top + photoFrom.height / 2 - (to.top + to.height / 2);
    const cropX = Math.max(0, (to.width - photoFrom.width / scale) / 2);
    const cropY = Math.max(0, (to.height - photoFrom.height / scale) / 2);
    cover.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          clipPath: `inset(${cropY}px ${cropX}px ${cropY}px ${cropX}px round ${16 / scale}px)`,
        },
        { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px round 0px 0px 24px 24px)" },
      ],
      { duration: 540, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
    );
    // Runs once, when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleClose() {
    if (isClosing) {
      return;
    }
    setIsClosing(true);
    window.setTimeout(onClose, origin ? 340 : 240);
  }

  function beginEdgeDrag(event: ReactPointerEvent<HTMLDivElement>) {
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Capture only keeps the drag going outside the strip.
    }
    edgeStartRef.current = { x: event.clientX, t: performance.now(), v: 0, lastX: event.clientX };
    setEdgeDrag({ x: 0, active: true, gone: false });
  }

  function moveEdgeDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const start = edgeStartRef.current;
    if (!start) {
      return;
    }
    const now = performance.now();
    start.v = (event.clientX - start.lastX) / Math.max(1, now - start.t);
    start.lastX = event.clientX;
    start.t = now;
    setEdgeDrag({ x: Math.max(0, event.clientX - start.x), active: true, gone: false });
  }

  function endEdgeDrag() {
    const start = edgeStartRef.current;
    edgeStartRef.current = null;
    if (!start) {
      return;
    }
    const distance = Math.max(0, start.lastX - start.x);
    if (distance > 110 || (distance > 30 && start.v > 0.6)) {
      setEdgeDrag({ x: distance, active: false, gone: true });
      window.setTimeout(onClose, 230);
    } else {
      setEdgeDrag({ x: 0, active: false, gone: false });
    }
  }

  function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!commentDraft.trim()) {
      return;
    }
    onAddComment(commentDraft);
    setCommentDraft("");
  }

  function closeMenu() {
    setIsMenuOpen(false);
    setIsConfirmingDelete(false);
  }

  useEffect(() => {
    if (!shareMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => setShareMessage(""), 2400);
    return () => window.clearTimeout(timeoutId);
  }, [shareMessage]);

  const places = getPlacesByIds(trip.placeIds);
  // Today's open/closed per stop (own and saved courses only, so browsing other courses costs no lookups).
  const [todayStatus, setTodayStatus] = useState<Record<string, OpenStatus>>({});
  const placeIdsKey = trip.placeIds.join(",");
  useEffect(() => {
    if (!checkTodayHours) {
      return;
    }
    let live = true;
    void checkOpen(getPlacesByIds(placeIdsKey.split(",")), seoulToday()).then((status) => {
      if (live) {
        setTodayStatus(status);
      }
    });
    return () => {
      live = false;
    };
  }, [checkTodayHours, placeIdsKey]);
  const localizedPlaces = places.map((place) => localizePlace(place, locale));
  const localizedTrip = localizeTrip(trip, locale);

  // The short link (/s/<code>) is fetched as soon as the share menu opens, so it is ready by the time a share target is
  // tapped (the share call itself has to stay inside the tap, without waiting on the network). Until then, or when the
  // server cannot make one, the long link is used.
  const [shortShare, setShortShare] = useState<{ key: string; url: string } | null>(null);
  useEffect(() => {
    if (!isShareMenuOpen || trip.placeIds.length < 2) {
      return;
    }
    const key = `${trip.placeIds.join(",")}|${localizedTrip.title}|${locale}`;
    if (shortShare?.key === key) {
      return;
    }
    let cancelled = false;
    void requestShortShareUrl(shareOrigin(), trip.placeIds, localizedTrip.title, locale).then((url) => {
      if (!cancelled && url) {
        setShortShare({ key, url });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isShareMenuOpen, trip.placeIds, localizedTrip.title, locale, shortShare]);
  const totalMinutes = getTotalMinutes(places);

  // Shared by every share handler below (Kakao, X, Facebook, WhatsApp, the OS share
  // sheet) — plain functions, not values computed at render time, since window.location
  // isn't available during server rendering and these must only run from a click handler.
  function getShareUrl() {
    const key = `${trip.placeIds.join(",")}|${localizedTrip.title}|${locale}`;
    return shortShare?.key === key ? shortShare.url : buildCourseShareUrl(shareOrigin(), trip.placeIds, localizedTrip.title, locale);
  }
  function getShareText() {
    return `${localizedTrip.title} · ${t("placesCount", { count: places.length })} · ${t("minutesCount", { count: totalMinutes })}`;
  }

  // Renders the same branded "constellation" card shown in the trip detail view to an
  // off-DOM canvas, shared by both the download button and the image-share flow below so
  // there's only one place that defines what the exported card looks like.
  async function renderShareCardCanvas(): Promise<HTMLCanvasElement | null> {
    if (places.length < 2) {
      setShareMessage(t("shareImageNeedsTwo"));
      return null;
    }

    const points = getCardPoints(places);
    const pathPoints = points.map((point) => `${point.x},${point.y}`).join(" ");
    const title = escapeXml(localizedTrip.title);
    const meta = escapeXml(`${localizedPlaces[0]?.area ?? t("seoulWide")} · ${trip.authorName}`);
    // The first six stops by name (two columns of three); a longer course just stops there. Names are cut short
    // so the second column ends before the logo in the box's corner.
    const stopNames = localizedPlaces.slice(0, 6).map((place) => escapeXml(place.name.length > 12 ? `${place.name.slice(0, 11)}…` : place.name));
    const summary = escapeXml(`${t("placesCount", { count: places.length })} · ${t("minutesCount", { count: totalMinutes })}`);
    // Shown as a watermark so a viewer who sees the card on Instagram/X/Threads (where
    // the image itself can't carry a real tappable link) still knows where to find it.
    const siteHandle = escapeXml(window.location.host);
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${CARD_SIZE}" height="${CARD_SIZE}" viewBox="0 0 ${CARD_SIZE} ${CARD_SIZE}">
        <defs>
          <radialGradient id="blue" cx="25%" cy="15%" r="60%">
            <stop offset="0%" stop-color="#4f8df7" stop-opacity="0.6"/>
            <stop offset="65%" stop-color="#15213a" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="lime" cx="80%" cy="80%" r="55%">
            <stop offset="0%" stop-color="#b7e86b" stop-opacity="0.45"/>
            <stop offset="65%" stop-color="#0b1220" stop-opacity="0"/>
          </radialGradient>
          <pattern id="stars" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.8" fill="rgba(255,255,255,0.3)"/>
          </pattern>
          <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="10" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <rect width="${CARD_SIZE}" height="${CARD_SIZE}" fill="#0b1220"/>
        <rect width="${CARD_SIZE}" height="${CARD_SIZE}" fill="url(#blue)"/>
        <rect width="${CARD_SIZE}" height="${CARD_SIZE}" fill="url(#lime)"/>
        <rect width="${CARD_SIZE}" height="${CARD_SIZE}" fill="url(#stars)" opacity="0.85"/>
        <text x="90" y="130" fill="rgba(255,255,255,0.4)" font-family="Arial, sans-serif" font-size="26" font-weight="800" letter-spacing="8">TRIP CHAIN</text>
        <text x="990" y="130" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="Arial, sans-serif" font-size="26" font-weight="700">${siteHandle}</text>
        <text x="90" y="228" fill="#ffffff" font-family="Arial, sans-serif" font-size="54" font-weight="900">${title}</text>
        <text x="90" y="280" fill="rgba(255,255,255,0.72)" font-family="Arial, sans-serif" font-size="28" font-weight="700">${meta}</text>
        <polyline points="${pathPoints}" fill="none" stroke="#b7e86b" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" opacity="0.9" filter="url(#glow)"/>
        ${points
          .map(
            (point) => `
              <circle cx="${point.x}" cy="${point.y}" r="42" fill="#b7e86b" opacity="0.18"/>
              <circle cx="${point.x}" cy="${point.y}" r="22" fill="#b7e86b"/>
              <text x="${point.x}" y="${point.y + 9}" text-anchor="middle" fill="#0b1220" font-family="Arial, sans-serif" font-size="24" font-weight="900">${point.label}</text>
            `,
          )
          .join("")}
        <text x="90" y="332" fill="#b7e86b" font-family="Arial, sans-serif" font-size="30" font-weight="800">${summary}</text>
        <rect x="70" y="880" width="940" height="140" rx="24" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.22)"/>
        ${stopNames
          .map(
            (name, index) => `
              <circle cx="${105 + Math.floor(index / 3) * 470}" cy="${928 + (index % 3) * 40}" r="13" fill="#b7e86b"/>
              <text x="${105 + Math.floor(index / 3) * 470}" y="${935 + (index % 3) * 40}" text-anchor="middle" fill="#0b1220" font-family="Arial, sans-serif" font-size="16" font-weight="900">${index + 1}</text>
              <text x="${131 + Math.floor(index / 3) * 470}" y="${937 + (index % 3) * 40}" fill="#ffffff" font-family="Arial, sans-serif" font-size="25" font-weight="700">${name}</text>
            `,
          )
          .join("")}
      </svg>`;

    const cardImage = new Image();
    const logoImage = new Image();

    try {
      await Promise.all([
        new Promise<void>((resolve, reject) => {
          cardImage.onload = () => resolve();
          cardImage.onerror = () => reject(new Error("card image failed"));
          cardImage.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        }),
        new Promise<void>((resolve, reject) => {
          logoImage.onload = () => resolve();
          logoImage.onerror = () => reject(new Error("logo image failed"));
          logoImage.src = "/tripchain-logo.svg";
        }),
      ]);
    } catch {
      setShareMessage(t("shareImageFailed"));
      return null;
    }

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    canvas.width = CARD_SIZE;
    canvas.height = CARD_SIZE;

    if (!context) {
      setShareMessage(t("shareImageFailed"));
      return null;
    }

    context.drawImage(cardImage, 0, 0);

    // The logo's own artwork is solid blue; recolor it to white on an offscreen canvas
    // (source-in keeps only the pixels the logo already drew, tinted white) rather than
    // stretching it into a fixed box, which was squashing its real proportions.
    const logoWidth = LOGO_TARGET_HEIGHT * LOGO_ASPECT;
    const whiteLogo = document.createElement("canvas");
    whiteLogo.width = logoWidth * 3;
    whiteLogo.height = LOGO_TARGET_HEIGHT * 3;
    const whiteLogoContext = whiteLogo.getContext("2d");

    if (whiteLogoContext) {
      whiteLogoContext.drawImage(logoImage, 0, 0, whiteLogo.width, whiteLogo.height);
      whiteLogoContext.globalCompositeOperation = "source-in";
      whiteLogoContext.fillStyle = "#ffffff";
      whiteLogoContext.fillRect(0, 0, whiteLogo.width, whiteLogo.height);

      context.globalAlpha = 0.7;
      context.drawImage(whiteLogo, LOGO_TARGET_RIGHT - logoWidth, LOGO_TARGET_TOP, logoWidth, LOGO_TARGET_HEIGHT);
      context.globalAlpha = 1;
    }

    return canvas;
  }

  function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  // The card image is the primary thing being shared (like sharing a music card to
  // Instagram Story) — text/url-only sharing is only a fallback for browsers that can't
  // share files (e.g. desktop). The link encodes the course's place ids directly (see
  // course-share.ts) rather than pointing at a per-trip server page — there's no
  // server-side trip storage (mobile-app-shell's publish flow is localStorage-only), but
  // every place id is static bundled data, so the link resolves for anyone regardless.
  // "More": the phone's own share sheet with the link alone. Adding a title, a text or the card picture makes an app like
  // KakaoTalk send those as extra messages next to the link; the link alone shows up as one clean preview card (picture, title and
  // description come from the page's own tags, see src/app/mobile/page.tsx). The picture is what the Instagram button shares.
  async function shareLinkOnly() {
    const shareUrl = getShareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ url: shareUrl });
        setIsShareMenuOpen(false);
        setShareMessage(t("shareDone"));
      } catch {
        // Share sheet was dismissed by the user — nothing to report.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsShareMenuOpen(false);
      setShareMessage(t("shareLinkCopied"));
    } catch {
      setIsShareMenuOpen(false);
      setShareMessage(t("shareLinkFailed"));
    }
  }

  async function shareTrip() {
    const shareText = getShareText();
    const shareUrl = getShareUrl();

    const canvas = await renderShareCardCanvas();
    const blob = canvas ? await canvasToPngBlob(canvas) : null;

    if (blob) {
      const file = new File([blob], `${localizedTrip.title.replace(/[\\/:*?"<>|]/g, "-")}-tripchain.png`, {
        type: "image/png",
      });

      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: localizedTrip.title, text: shareText, url: shareUrl });
          setIsShareMenuOpen(false);
          setShareMessage(t("shareDone"));
        } catch {
          // Share sheet was dismissed by the user — nothing to report.
        }
        return;
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({ title: localizedTrip.title, text: shareText, url: shareUrl });
        setIsShareMenuOpen(false);
        setShareMessage(t("shareDone"));
      } catch {
        // Share sheet was dismissed by the user — nothing to report.
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsShareMenuOpen(false);
      setShareMessage(t("shareLinkCopied"));
    } catch {
      setIsShareMenuOpen(false);
      setShareMessage(t("shareLinkFailed"));
    }
  }

  async function shareToKakao() {
    const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY;
    if (!appKey) {
      setShareMessage(t("kakaoShareFailed"));
      return;
    }

    try {
      await shareToKakaoTalk({
        appKey,
        title: localizedTrip.title,
        description: localizedTrip.description || `${t("placesCount", { count: places.length })} · ${t("minutesCount", { count: totalMinutes })}`,
        imageUrl: buildCoursePreviewImageUrl(shareOrigin(), trip.placeIds, localizedTrip.title, locale),
        link: getShareUrl(),
        buttonLabel: t("loadToChainButton"),
      });
    } catch {
      setShareMessage(t("kakaoShareFailed"));
    }
  }

  // X, Facebook and WhatsApp all publish a real share-intent URL (unlike Instagram/TikTok,
  // which don't — see sns-share.ts), so these just open that link directly.
  function shareToTwitter() {
    window.open(buildTwitterShareUrl(getShareUrl()), "_blank", "noopener,noreferrer");
  }
  function shareToFacebook() {
    window.open(buildFacebookShareUrl(getShareUrl()), "_blank", "noopener,noreferrer");
  }
  function shareToWhatsApp() {
    window.open(buildWhatsAppShareUrl(getShareUrl()), "_blank", "noopener,noreferrer");
  }
  function shareToLine() {
    window.open(buildLineShareUrl(getShareUrl()), "_blank", "noopener,noreferrer");
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setShareMessage(t("shareLinkCopied"));
    } catch {
      setShareMessage(t("shareLinkFailed"));
    }
  }

  async function downloadShareCard() {
    const canvas = await renderShareCardCanvas();
    if (!canvas) {
      return;
    }

    const link = document.createElement("a");
    link.download = `${localizedTrip.title.replace(/[\\/:*?"<>|]/g, "-")}-tripchain.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setShareMessage(t("shareImageSaved"));
  }

  // Share targets in the order that suits the viewer's language (KakaoTalk first in Korean, LINE first in
  // Japanese). Instagram has no web share link, so its tile opens the phone's own share sheet with the card
  // image (the only way a website can hand something to Instagram).
  const SHARE_APP_RUNNERS: Record<Exclude<BrandTileName, "naver" | "navermap" | "kakaomap" | "googlemaps">, { label: string; run: () => void; keepsSheet?: boolean }> = {
    kakaotalk: { label: t("shareKakaoShort"), run: () => void shareToKakao() },
    // Opens the phone's own share sheet: this sheet stays under it (it closes by itself once something was shared).
    instagram: { label: "Instagram", run: () => void shareTrip(), keepsSheet: true },
    x: { label: "X", run: shareToTwitter },
    facebook: { label: "Facebook", run: shareToFacebook },
    whatsapp: { label: "WhatsApp", run: shareToWhatsApp },
    line: { label: "LINE", run: shareToLine },
  };
  const SHARE_APP_ORDER: Record<string, (keyof typeof SHARE_APP_RUNNERS)[]> = {
    ko: ["kakaotalk", "instagram", "x", "facebook", "whatsapp", "line"],
    en: ["instagram", "whatsapp", "x", "facebook", "line", "kakaotalk"],
    ja: ["line", "instagram", "x", "whatsapp", "facebook", "kakaotalk"],
    zh: ["instagram", "whatsapp", "line", "x", "facebook", "kakaotalk"],
  };
  const shareApps = (SHARE_APP_ORDER[locale] ?? SHARE_APP_ORDER.en).map((brand) => ({ brand, ...SHARE_APP_RUNNERS[brand] }));
  const shareActions = [
    { key: "copy", label: t("shareCopyLink"), icon: <LinkIcon className="h-5 w-5" />, run: () => void copyShareLink() },
    { key: "image", label: t("shareSaveImageShort"), icon: <DownloadIcon className="h-5 w-5" />, run: () => void downloadShareCard() },
    { key: "more", label: t("shareMoreApps"), icon: <MoreIcon className="h-5 w-5" />, run: () => void shareLinkOnly(), keepsSheet: true },
  ];

  return (
    <div
      className={cn(
        "absolute inset-0 z-40 flex flex-col bg-background",
        edgeDrag.active || edgeDrag.x > 0 || edgeDrag.gone
          ? ""
          : isClosing
            ? origin
              ? "detail-zoom-out"
              : "detail-page-out"
            : origin
              ? "detail-zoom"
              : "detail-page",
      )}
      style={
        {
          "--o-top": `${origin?.top ?? 0}px`,
          "--o-right": `${origin?.right ?? 0}px`,
          "--o-bottom": `${origin?.bottom ?? 0}px`,
          "--o-left": `${origin?.left ?? 0}px`,
          ...(edgeDrag.active || edgeDrag.x > 0 || edgeDrag.gone
            ? {
                transform: `translateX(${edgeDrag.gone ? "100%" : `${edgeDrag.x}px`})`,
                transition: edgeDrag.active ? "none" : "transform 230ms cubic-bezier(0.22, 1, 0.36, 1)",
                boxShadow: "-18px 0 48px rgba(15, 23, 42, 0.18)",
              }
            : {}),
        } as CSSProperties
      }
    >
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 top-24 z-30 w-5 touch-none"
        onPointerCancel={endEdgeDrag}
        onPointerDown={beginEdgeDrag}
        onPointerMove={moveEdgeDrag}
        onPointerUp={endEdgeDrag}
      />
      {/* Floating back button (and "my course" tag) instead of a docked header; a white fade
          appears behind them once the page scrolls, like the other screens. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 [height:calc(5.25rem+env(safe-area-inset-top))] transition-opacity duration-300",
          isScrolled ? "opacity-100" : "opacity-0",
        )}
        style={{
          background:
            "linear-gradient(to bottom, var(--background) 0%, var(--background) 66%, transparent 100%)",
        }}
      />
      <button
        aria-label={t("backAria")}
        className="ios-glass absolute left-4 [top:calc(0.75rem+env(safe-area-inset-top))] z-20 grid h-11 w-11 place-items-center rounded-full text-muted-strong"
        onClick={handleClose}
        type="button"
      >
        <ArrowLeftIcon className="h-[1.375rem] w-[1.375rem]" />
      </button>
      {trip.isMine && onOpenMyProfile ? (
        <button
          aria-label={t("navProfile")}
          className="absolute right-4 [top:calc(0.75rem+env(safe-area-inset-top))] z-20 flex h-10 items-center transition active:scale-95"
          onClick={(event) => onOpenMyProfile((event.currentTarget.firstElementChild as HTMLElement | null) ?? event.currentTarget)}
          type="button"
        >
          <MyBadge />
        </button>
      ) : hasAuthorAvatar(trip) ? (
        // Someone else's course: their picture, which opens their profile (as their name does).
        <button
          aria-label={trip.authorName}
          className="absolute right-4 [top:calc(0.75rem+env(safe-area-inset-top))] z-20 flex h-10 items-center transition active:scale-95"
          onClick={(event) => onOpenAuthor(trip.authorHandle, (event.currentTarget.firstElementChild as HTMLElement | null) ?? undefined)}
          type="button"
        >
          <ProfileAvatar picture={trip.authorPicture ?? null} />
        </button>
      ) : (
        (trip.isMine || trip.isSample) && (
          <span className="pointer-events-none absolute right-4 [top:calc(0.75rem+env(safe-area-inset-top))] z-20 flex h-10 items-center">
            {trip.isMine ? <MyBadge /> : <SampleBadge />}
          </span>
        )
      )}

      <div
        ref={scrollRef}
        className="app-scroll-area min-w-0 flex-1 overflow-y-auto px-5 [padding-bottom:calc(6.5rem+env(safe-area-inset-bottom))] [padding-top:calc(4rem+env(safe-area-inset-top))]"
        onScroll={(event) => {
          const scrolled = event.currentTarget.scrollTop > 8;
          setIsScrolled((current) => (current === scrolled ? current : scrolled));
        }}
      >
        {coverSrc && !coverFailed && (
          // Edge to edge and up under the status bar (the negative margins cancel the page's own padding);
          // the back button floats over it, with a faint shade behind so the white button never vanishes.
          <div
            className="relative -mx-5 mb-5 overflow-hidden rounded-b-3xl will-change-transform [margin-top:calc(-4rem-env(safe-area-inset-top))]"
            ref={coverRef}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              className="block w-full object-cover [height:calc(17rem+env(safe-area-inset-top))]"
              onError={() => setCoverFailed(true)}
              src={coverSrc}
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" />
          </div>
        )}
        <Badge tone="neutral">{localizedPlaces[0]?.area ?? t("seoulWide")}</Badge>
        <div className="mt-3 flex items-start justify-between gap-2">
          <h1 className="break-keep text-[1.75rem] font-extrabold leading-9 tracking-tight text-balance">{localizedTrip.title}</h1>
          {trip.isMine && (
            <div className="relative shrink-0">
              <button
                aria-label={t("moreOptionsAria")}
                className="ios-btn grid h-10 w-10 shrink-0 place-items-center rounded-full"
                onClick={() => setIsMenuOpen((open) => !open)}
                type="button"
              >
                <MoreIcon className="h-5 w-5" />
              </button>
              {isMenuOpen && (
                <>
                  <button
                    aria-hidden="true"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={closeMenu}
                    tabIndex={-1}
                  />
                  <div className="action-menu absolute right-0 top-11 z-20 w-64 overflow-hidden p-2">
                    {!isConfirmingDelete && (
                      <>
                        <VisibilityMenuItems
                          onChoose={(visibility) => {
                            onSetVisibility(trip.id, visibility);
                            setShareMessage(t("visibilityChanged", { name: t(VISIBILITY_LABEL_KEYS[visibility]) }));
                          }}
                          onDone={closeMenu}
                          value={trip.visibility}
                        />
                        <div className="mx-3 my-1.5 h-px bg-[var(--hairline)]" />
                      </>
                    )}
                    {!isConfirmingDelete ? (
                      <button
                        className={cn(MENU_ROW, menuRowTone(true))}
                        onClick={() => setIsConfirmingDelete(true)}
                        type="button"
                      >
                        <TrashIcon className={menuIcon(true)} />
                        {t("deleteChainButton")}
                      </button>
                    ) : (
                      <div className="p-3">
                        <p className="text-sm font-bold text-foreground">{t("deleteChainConfirmTitle")}</p>
                        <p className="mt-1 text-sm text-muted">{t("deleteChainConfirmBody")}</p>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            className="ios-btn rounded-full py-2.5 text-sm font-semibold"
                            onClick={closeMenu}
                            type="button"
                          >
                            {t("cancel")}
                          </button>
                          <button
                            className="rounded-full bg-danger py-2.5 text-sm font-bold text-white transition hover:opacity-90"
                            onClick={() => onDelete(trip.id)}
                            type="button"
                          >
                            {t("deleteButton")}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <p className="mt-1.5 text-sm font-semibold text-muted">
          {trip.authorHandle === "shared-link" ? (
            <span className="font-bold text-foreground">{trip.authorName}</span>
          ) : (
            <button
              className="font-bold text-foreground hover:underline"
              onClick={() => onOpenAuthor(trip.authorHandle)}
              type="button"
            >
              {trip.authorName}
            </button>
          )}{" "}
          · {t(visibilityLabelKey[trip.visibility])}
        </p>
        {localizedTrip.description && (
          <p className="mt-3 break-keep text-[0.9375rem] leading-7 text-muted-strong text-pretty">{localizedTrip.description}</p>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="ios-row p-3.5">
            <p className="text-sm font-semibold text-muted">{t("statPlaces")}</p>
            <p className="mt-1 text-base font-extrabold">{t("placesCount", { count: places.length })}</p>
          </div>
          <div className="ios-row p-3.5">
            <p className="text-sm font-semibold text-muted">{t("statDurationTotal")}</p>
            <p className="mt-1 text-base font-extrabold">{t("minutesCount", { count: totalMinutes })}</p>
          </div>
          <div className="ios-row p-3.5">
            <p className="text-sm font-semibold text-muted">{t("statSaved")}</p>
            <p className="mt-1 text-base font-extrabold">{trip.saved.toLocaleString()}</p>
          </div>
        </div>

        {places.length >= 2 && (
          <div className="mt-4 overflow-hidden rounded-3xl">
            <ConstellationCard places={places} />
          </div>
        )}

        {/* minmax(0, 1fr): a bare grid column sizes to its widest row's no-wrap title (a long
            English place name pushed the cards well past the screen edge). */}
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3">
          {localizedPlaces.map((place, index) => (
            <article className="ios-row min-w-0 p-3" key={place.id}>
              <div className="flex items-center gap-3">
                {/* Same lime-green chip as the route markers on the map above. */}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#b7e86b] text-xs font-extrabold text-[#0b1220]">
                  {index + 1}
                </span>
                <PlacePhotoThumb
                  label={place.name}
                  onFallback={() => setPhotoPlaceId(null)}
                  onOpenPhoto={() => setPhotoPlaceId(place.id)}
                  place={place}
                  size="md"
                />
                <button
                  className="min-w-0 flex-1 text-left"
                  onClick={() => setSelectedPlaceId(place.id)}
                  type="button"
                >
                  <h3 className="truncate text-[1.0625rem] font-bold">{place.name}</h3>
                  <p className="mt-0.5 text-sm text-muted">
                    {todayStatus[place.id] === "closed" && (
                      <span className="font-bold text-danger">{t("closedToday")} · </span>
                    )}
                    {place.source === "dining"
                      ? placeSubtitle(place, categoryText(place, categoryLabel), locale)
                      : `${place.area} · ${place.duration} · ${place.fee}`}
                  </p>
                </button>
                {/* The author can pick which spot's photo represents the course in lists. */}
                {trip.isMine &&
                  (!trip.coverImage && coverPlaceId === place.id ? (
                    <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-extrabold text-primary-strong">
                      {t("coverBadge")}
                    </span>
                  ) : (
                    <button
                      aria-label={t("setCoverAria")}
                      className="ios-btn grid h-10 w-10 shrink-0 place-items-center rounded-full"
                      onClick={() => onSetCover(trip.id, place.id)}
                      title={t("setCoverAria")}
                      type="button"
                    >
                      <ImageIcon className="h-4 w-4" />
                    </button>
                  ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 scroll-mt-4" ref={commentsRef}>
          <h3 className="text-lg font-extrabold">
            {t("commentsHeading", { count: comments.length })}
          </h3>

          {canComment ? (
          <form className="mt-3 flex items-center gap-2" onSubmit={submitComment}>
            <input
              className="ios-pill min-w-0 flex-1 rounded-full px-5 py-3 text-base outline-none placeholder:text-muted focus:ring-2 focus:ring-primary/40"
              onChange={(event) => setCommentDraft(event.target.value)}
              placeholder={t("commentPlaceholder")}
              value={commentDraft}
            />
            <button
              aria-label={t("commentSubmitAria")}
              className="shrink-0 rounded-full bg-primary px-5 py-3 text-[0.9375rem] font-extrabold text-white transition hover:bg-primary-strong active:scale-95 disabled:opacity-50"
              disabled={!commentDraft.trim()}
              type="submit"
            >
              {t("commentSubmit")}
            </button>
          </form>
          ) : (
            <p className="ios-row mt-3 px-4 py-3 text-sm font-semibold text-muted-strong">{t("commentSignInHint")}</p>
          )}
          {commentError && <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400">{commentError}</p>}

          {comments.length === 0 ? (
            <p className="mt-3 text-sm leading-5 text-muted">{t("commentEmpty")}</p>
          ) : (
            <div className="mt-3 grid gap-2.5">
              {comments.map((comment) => (
                <div className="ios-row p-4" key={comment.id}>
                  <div className="flex items-center justify-between gap-2">
                    {comment.authorHandle ? (
                      <button
                        className="min-w-0 truncate text-left text-sm font-extrabold"
                        onClick={() => onOpenAuthor(comment.authorHandle as string)}
                        type="button"
                      >
                        {comment.authorName}
                      </button>
                    ) : (
                      <p className="min-w-0 truncate text-sm font-extrabold">{comment.authorName}</p>
                    )}
                    {comment.isMine && onDeleteComment && (
                      <button
                        className="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold text-muted transition hover:text-muted-strong active:scale-95"
                        onClick={() => onDeleteComment(comment.id)}
                        type="button"
                      >
                        {t("commentDelete")}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[0.9375rem] leading-6 text-muted-strong text-pretty">{comment.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Other courses like this one, after the comments. */}
        {onOpenTrip && <SimilarCourses onOpenTrip={onOpenTrip} trips={similarTrips ?? []} />}
      </div>

      {/* Floating round buttons instead of a docked bar. The gradient only fades the page
          content out behind them; the footer itself ignores pointer events. */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/85 to-transparent px-5 pt-10 [padding-bottom:calc(1rem+env(safe-area-inset-bottom))]">
        {/* Just above the round buttons (56 px tall, 16 px from the bottom), with a 12 px gap. */}
        {shareMessage && (
          <Toast
            className="absolute inset-x-5 bottom-[calc(5.25rem+env(safe-area-inset-bottom))]"
            message={shareMessage}
            tone={NOTICE_KEYS.some((key) => t(key) === shareMessage) ? "notice" : "done"}
          />
        )}
        <div className="pointer-events-auto mx-auto flex w-fit items-center gap-3">
          <button
            aria-label={t("loadToChainButton")}
            className={cn(FLOAT_BUTTON, FLOAT_BUTTON_IDLE)}
            onClick={() => onLoadToChain(trip)}
            title={t("loadToChainButton")}
            type="button"
          >
            <MapPlusIcon className="h-[1.375rem] w-[1.375rem]" />
          </button>
          <button
            aria-label={t("likeButton", { count: (trip.likes + (isLiked ? 1 : 0)).toLocaleString() })}
            className={cn(FLOAT_BUTTON, isLiked ? FLOAT_BUTTON_ACTIVE : FLOAT_BUTTON_IDLE)}
            onClick={() => onToggleLike(trip.id)}
            type="button"
          >
            <PopOnActive active={isLiked}>
              <HeartIcon className="h-[1.375rem] w-[1.375rem]" filled={isLiked} />
            </PopOnActive>
          </button>
          {/* Comments: jumps down to the comment box, so talking about a course is one tap away. */}
          <button
            aria-label={t("commentsHeading", { count: comments.length })}
            className={cn(FLOAT_BUTTON, FLOAT_BUTTON_IDLE)}
            onClick={() => commentsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            type="button"
          >
            <CommentIcon className="h-[1.375rem] w-[1.375rem]" />
          </button>
          <button
            aria-label={isSaved ? t("savedButton") : t("saveButton")}
            className={cn(FLOAT_BUTTON, isSaved ? FLOAT_BUTTON_ACTIVE : FLOAT_BUTTON_IDLE)}
            onClick={() => onToggleSave(trip.id)}
            type="button"
          >
            <PopOnActive active={isSaved}>
              <BookmarkIcon className="h-[1.375rem] w-[1.375rem]" />
            </PopOnActive>
          </button>
          <button
            aria-label={t("shareButton")}
            className={cn(FLOAT_BUTTON, FLOAT_BUTTON_IDLE)}
            onClick={() => setIsShareMenuOpen(true)}
            type="button"
          >
            <ShareIcon className="h-[1.375rem] w-[1.375rem]" />
          </button>
        </div>
      </footer>

      {isShareMenuOpen && (
        <ShareSheetFrame closeLabel={t("cancel")} onClose={() => setIsShareMenuOpen(false)} title={t("shareSheetTitle")}>
            {/* What a chat app will show under the link: the same picture the link's preview uses. */}
            <div className="mt-4 overflow-hidden rounded-2xl bg-surface-muted shadow-[0_6px_18px_-8px_rgba(15,23,42,0.3)] ring-1 ring-black/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt=""
                className="block aspect-[1200/630] w-full object-cover"
                src={buildCoursePreviewImageUrl("", trip.placeIds, localizedTrip.title, locale)}
              />
            </div>

            {/* The apps sit in one sideways-scrolling row (the viewer's language decides who comes first); the
                plain actions are a list under it, the way the phone's own share sheet is laid out. */}
            <div className="app-scroll-area -mx-5 mt-5 flex gap-4 overflow-x-auto px-5">
              {shareApps.map((app) => (
                <button
                  className="flex w-[4.25rem] shrink-0 flex-col items-center gap-1.5 active:opacity-70"
                  key={app.brand}
                  onClick={() => {
                    if (!app.keepsSheet) {
                      setIsShareMenuOpen(false);
                    }
                    app.run();
                  }}
                  type="button"
                >
                  <BrandTile brand={app.brand} className="h-[3.5rem] w-[3.5rem]" />
                  <span className="max-w-full truncate text-xs font-semibold text-muted-strong">{app.label}</span>
                </button>
              ))}
            </div>

            <div className="ios-row mt-4 overflow-hidden p-1.5">
              {shareActions.map((action) => (
                <button
                  className={MENU_ROW}
                  key={action.key}
                  onClick={() => {
                    if (!("keepsSheet" in action && action.keepsSheet)) {
                      setIsShareMenuOpen(false);
                    }
                    action.run();
                  }}
                  type="button"
                >
                  <span className={cn("grid place-items-center", menuIcon())}>{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
        </ShareSheetFrame>
      )}

      {photoPlaceId && (
        <PhotoLightbox
          name={localizedPlaces.find((place) => place.id === photoPlaceId)?.name ?? ""}
          onClose={() => setPhotoPlaceId(null)}
          place={localizedPlaces.find((place) => place.id === photoPlaceId) ?? localizedPlaces[0]}
        />
      )}

      {selectedPlace && (
        <PlaceSheet
          key={selectedPlace.id}
          comments={placeComments[selectedPlace.id] ?? []}
          isBookmarked={bookmarkedPlaceIds.has(selectedPlace.id)}
          isInChain={chainIds.includes(selectedPlace.id)}
          onAddComment={(text) => onAddPlaceComment(selectedPlace.id, text)}
          onAddToChain={(place) => {
            onAddPlaceToChain(place);
            setSelectedPlaceId(null);
            setShareMessage(t("addedToChain"));
          }}
          onClose={() => setSelectedPlaceId(null)}
          onSelectPlace={setSelectedPlaceId}
          onToggleBookmark={onToggleBookmarkPlace}
          place={selectedPlace}
        />
      )}
    </div>
  );
}

// The share sheet's frame: the backdrop, the panel and its title row, with a handle on top like the place sheet's. It goes down
// with a swipe (a finger anywhere on it, a mouse on the handle) or a tap on the backdrop or the X.
function ShareSheetFrame({
  children,
  closeLabel,
  onClose,
  title,
}: {
  children: ReactNode;
  closeLabel: string;
  onClose: () => void;
  title: string;
}) {
  const { close, grabProps, isClosing, panelClass, panelRef, panelStyle } = useSheetDismiss(onClose);

  return (
    <div
      className={cn("absolute inset-0 z-50 flex items-end bg-black/35", isClosing ? "sheet-backdrop-out" : "sheet-backdrop")}
      onClick={close}
      role="presentation"
    >
      <div
        aria-label={title}
        aria-modal="true"
        className={cn(
          "glass-panel relative w-full rounded-t-[2rem] px-5 pt-5 [padding-bottom:calc(1.5rem+env(safe-area-inset-bottom))]",
          panelClass,
        )}
        onClick={(event) => event.stopPropagation()}
        ref={panelRef}
        role="dialog"
        style={panelStyle}
      >
        {/* Grab handle, the same as the place sheet's: it shows the sheet can be pulled down (a mouse drags it too). */}
        <div className="-mx-5 -mt-5 flex cursor-grab touch-none justify-center px-5 pb-3 pt-3 active:cursor-grabbing" {...grabProps}>
          <span className="h-1.5 w-11 rounded-full bg-border-strong" />
        </div>
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-extrabold tracking-tight">{title}</h3>
          <button aria-label={closeLabel} className="ios-btn grid h-9 w-9 place-items-center rounded-full" onClick={close} type="button">
            <CloseIcon className="h-[1.125rem] w-[1.125rem]" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
