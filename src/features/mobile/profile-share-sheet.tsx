"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CloseIcon, LinkIcon, ShareIcon, UserIcon } from "@/components/layout/app-icons";
import { useT } from "@/features/mobile/i18n/i18n-context";
import { cn } from "@/lib/utils";

// The link that opens someone's profile in the app (the shell reads ?profile= on load).
export function buildProfileShareUrl(handle: string) {
  return `${window.location.origin}/mobile?profile=${encodeURIComponent(handle)}`;
}

// 프로필 공유, like Instagram's: a card that pops up over the blurred profile, with the picture, name, @handle, a QR code that
// opens the profile, and the logo; "공유하기" (the phone's share sheet) and "링크 복사" under it,
// and an X at the bottom.
export function ProfileShareSheet({
  handle,
  name,
  onClose,
  picture,
}: {
  handle: string;
  name: string;
  onClose: () => void;
  picture: string | null;
}) {
  const t = useT();
  const [qr, setQr] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const url = buildProfileShareUrl(handle);

  useEffect(() => {
    let alive = true;
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#2f6fe4", light: "#00000000" } })
      .then((svg) => {
        if (alive) setQr(svg);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [url]);

  function close() {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(onClose, 200);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(t("shareLinkCopied"));
    } catch {
      setMessage(t("shareLinkFailed"));
    }
  }

  async function shareMore() {
    if (navigator.share) {
      try {
        await navigator.share({ url });
      } catch {
        // dismissed
      }
      return;
    }
    await copyLink();
  }

  return (
    // The profile stays behind, blurred and dimmed; tapping it closes too.
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center px-10">
      <div
        aria-hidden="true"
        className={cn("absolute inset-0 [-webkit-tap-highlight-color:transparent]", isClosing ? "share-blur-out" : "share-blur-in")}
        onClick={close}
      />
      <div className={cn("relative w-full max-w-[15.5rem]", isClosing ? "share-card-out" : "share-card-in")}>
        <div className="relative rounded-[1.75rem] bg-white px-5 pb-4 pt-10 text-center text-slate-900 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.45)]">
          <span className="absolute left-1/2 top-0 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full bg-white p-1 shadow-[0_8px_20px_rgba(15,23,42,0.18)]">
            {picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt="" className="h-full w-full rounded-full object-cover" referrerPolicy="no-referrer" src={picture} />
            ) : (
              <span className="grid h-full w-full place-items-center rounded-full bg-primary-soft text-primary-strong">
                <UserIcon className="h-7 w-7" />
              </span>
            )}
          </span>
          <p className="truncate text-lg font-extrabold">{name}</p>
          <p className="truncate text-xs font-semibold text-primary-strong">@{handle}</p>
          {/* The QR, in the theme's strong blue (the logo under it says it is Trip Chain). */}
          <div
            aria-label={t("profileShareQrAria")}
            className="mx-auto mt-4 aspect-square w-full max-w-[10rem] [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={qr ? { __html: qr } : undefined}
            role="img"
          />
          <p className="mt-3 break-keep text-[0.6875rem] leading-4 text-slate-500 text-balance">{t("profileShareHint")}</p>
          <div className="mt-3 border-t border-slate-100 pt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Trip Chain" className="mx-auto block h-4 w-auto" src="/tripchain-logo-horizontal.svg" />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary text-sm font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(47,111,228,0.55)] transition active:scale-[0.98]"
            onClick={() => void shareMore()}
            type="button"
          >
            <ShareIcon className="h-4 w-4" />
            {t("profileShareButton")}
          </button>
          <button
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-white text-sm font-extrabold text-primary-strong transition active:scale-[0.98]"
            onClick={() => void copyLink()}
            type="button"
          >
            <LinkIcon className="h-4 w-4" />
            {t("shareCopyLink")}
          </button>
        </div>
        <p aria-live="polite" className="mt-2 h-5 text-center text-sm font-semibold text-white drop-shadow">
          {message}
        </p>
      </div>

      <button
        aria-label={t("backAria")}
        className="share-x-in absolute left-1/2 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-white/90 text-slate-700 shadow-[0_8px_20px_rgba(15,23,42,0.2)] transition active:scale-95 [bottom:calc(1.5rem+env(safe-area-inset-bottom))]"
        onClick={close}
        type="button"
      >
        <CloseIcon className="h-5 w-5" />
      </button>
    </div>
  );
}
