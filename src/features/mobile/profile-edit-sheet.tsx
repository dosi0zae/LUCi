"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowLeftIcon, ImageIcon } from "@/components/layout/app-icons";
import { fileToAvatarDataUrl } from "@/features/mobile/cover-image";
import { useT } from "@/features/mobile/i18n/i18n-context";
import { ProfileAvatar } from "@/features/mobile/my-badge";
import { cn } from "@/lib/utils";

// The person's own profile as others see it: a nickname (empty = the Google name) and a picture (own photo or the
// Google one). Saved to the account through /api/me/profile.

export type OwnProfile = {
  handle: string;
  displayName: string;
  googleName: string;
  // False until the person has been asked for a nickname (see NicknameSetupSheet).
  nicknameChosen: boolean;
  picture: string | null;
  hasOwnPicture: boolean;
  followers: number;
  following: number;
  // 내 취향 picks kept on the account (taste-picks.ts), or null.
  taste?: unknown;
};

const NICKNAME_MAX = 20;

export function ProfileEditSheet({
  profile,
  googlePicture,
  onClose,
  leaving = false,
  onSaved,
}: {
  profile: OwnProfile;
  googlePicture: string | null;
  onClose: () => void;
  // Closed: slides away (see useExitPresence).
  leaving?: boolean;
  onSaved: (profile: OwnProfile) => void;
}) {
  const t = useT();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.displayName === profile.googleName ? "" : profile.displayName);
  // undefined = unchanged, null = back to the Google photo, a string = a new own photo.
  const [newPicture, setNewPicture] = useState<string | null | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewPicture = newPicture === undefined ? profile.picture : newPicture ?? googlePicture;
  const showsOwnPicture = newPicture === undefined ? profile.hasOwnPicture : newPicture !== null;

  async function pickPhoto(file: File | undefined) {
    if (!file) {
      return;
    }
    try {
      setNewPicture(await fileToAvatarDataUrl(file));
      setError(null);
    } catch {
      setError(t("profileSaveFailed"));
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/me/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name.trim(), ...(newPicture !== undefined ? { avatarImage: newPicture } : {}) }),
      });
      const data = await response.json();
      if (!response.ok || !data?.profile) {
        throw new Error("save failed");
      }
      onSaved(data.profile);
    } catch {
      setError(t("profileSaveFailed"));
      setIsSaving(false);
    }
  }

  return (
    <div className={cn("absolute inset-0 z-50 flex flex-col bg-background", leaving ? "detail-page-out" : "detail-page")}>
      <header className="flex items-center gap-2 px-4 pb-3 [padding-top:calc(0.75rem+env(safe-area-inset-top))]">
        <button
          aria-label={t("backAria")}
          className="ios-glass grid h-11 w-11 place-items-center rounded-full text-muted-strong"
          onClick={onClose}
          type="button"
        >
          <ArrowLeftIcon className="h-[1.375rem] w-[1.375rem]" />
        </button>
        <h1 className="text-lg font-extrabold">{t("editProfile")}</h1>
      </header>

      <form className="app-scroll-area min-w-0 flex-1 overflow-y-auto px-5 pb-10 pt-2" onSubmit={save}>
        <p className="text-sm font-extrabold text-muted-strong">{t("profilePhotoLabel")}</p>
        <div className="mt-3 flex items-center gap-4">
          <ProfileAvatar className="h-20 w-20" iconClassName="h-9 w-9" picture={previewPicture} />
          <div className="flex flex-col items-start gap-2">
            <button
              className="ios-btn flex h-10 items-center gap-2 rounded-full px-4 text-sm font-bold"
              onClick={() => fileRef.current?.click()}
              type="button"
            >
              <ImageIcon className="h-4 w-4" />
              {t("changePhoto")}
            </button>
            {showsOwnPicture && googlePicture && (
              <button className="px-1 text-sm font-semibold text-muted" onClick={() => setNewPicture(null)} type="button">
                {t("useGooglePhoto")}
              </button>
            )}
          </div>
          <input
            accept="image/*"
            className="hidden"
            onChange={(event) => void pickPhoto(event.target.files?.[0])}
            ref={fileRef}
            type="file"
          />
        </div>

        <label className="mt-7 block text-sm font-extrabold text-muted-strong" htmlFor="profile-nickname">
          {t("nicknameLabel")}
        </label>
        <input
          className="ios-pill mt-2 w-full rounded-full px-5 py-3 text-base font-semibold outline-none placeholder:text-muted focus:ring-2 focus:ring-primary/40"
          id="profile-nickname"
          maxLength={NICKNAME_MAX}
          onChange={(event) => setName(event.target.value)}
          placeholder={profile.googleName}
          value={name}
        />
        <p className="mt-2 px-1 text-xs leading-5 text-muted">{t("nicknameHint")}</p>

        {error && <p className="mt-4 text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}

        <button
          className="mt-8 h-12 w-full rounded-full bg-primary text-base font-extrabold text-white transition hover:bg-primary-strong active:scale-[0.98] disabled:opacity-50"
          disabled={isSaving}
          type="submit"
        >
          {t("profileSave")}
        </button>
      </form>
    </div>
  );
}

// Asked once, right after the first sign-in (and once for accounts made before this existed): the name others see on
// the person's courses and comments. "Keep my Google name" stores an empty nickname, so it is not asked again; either
// way it can be changed later under 프로필 편집. The name is read from the account wherever it is shown, so a change
// reaches every course already made.
export function NicknameSetupSheet({ profile, onDone }: { profile: OwnProfile; onDone: (profile: OwnProfile) => void }) {
  const t = useT();
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(displayName: string) {
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch("/api/me/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      const data = await response.json();
      if (!response.ok || !data?.profile) {
        throw new Error("save failed");
      }
      onDone(data.profile);
    } catch {
      setError(t("profileSaveFailed"));
      setIsSaving(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim()) {
      void choose(name.trim());
    }
  }

  return (
    <div className="sheet-backdrop absolute inset-0 z-[60] flex items-end bg-black/35" role="presentation">
      <form
        aria-label={t("nicknameSetupTitle")}
        aria-modal="true"
        className="glass-panel sheet-panel relative w-full rounded-t-[2rem] px-5 pt-6 [padding-bottom:calc(1.5rem+env(safe-area-inset-bottom))]"
        onSubmit={submit}
        role="dialog"
      >
        <h3 className="text-2xl font-extrabold tracking-tight">{t("nicknameSetupTitle")}</h3>
        <p className="mt-2 text-[0.9375rem] leading-6 text-muted-strong text-pretty">
          {t("nicknameSetupBody", { name: profile.googleName })}
        </p>
        <input
          aria-label={t("nicknameLabel")}
          className="ios-pill mt-5 w-full rounded-full px-5 py-3 text-base font-semibold outline-none placeholder:text-muted focus:ring-2 focus:ring-primary/40"
          maxLength={NICKNAME_MAX}
          onChange={(event) => setName(event.target.value)}
          placeholder={t("nicknameSetupPlaceholder")}
          value={name}
        />
        {error && <p className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>}
        <button
          className="mt-5 h-12 w-full rounded-full bg-primary text-base font-extrabold text-white transition hover:bg-primary-strong active:scale-[0.98] disabled:opacity-50"
          disabled={!name.trim() || isSaving}
          type="submit"
        >
          {t("nicknameSetupSave")}
        </button>
        <button
          className="mt-2 h-11 w-full rounded-full text-[0.9375rem] font-bold text-muted-strong transition active:scale-[0.98] disabled:opacity-50"
          disabled={isSaving}
          onClick={() => void choose("")}
          type="button"
        >
          {t("nicknameSetupSkip")}
        </button>
      </form>
    </div>
  );
}
