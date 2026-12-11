"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  GlobeIcon,
  HelpIcon,
  InfoIcon,
  LanguageIcon,
  LinkIcon,
  LockIcon,
  LogoutIcon,
  MessageIcon,
  ThemeIcon,
  TrashIcon,
  UserIcon,
} from "@/components/layout/app-icons";
import { useLocale, useT } from "@/features/mobile/i18n/i18n-context";
import { SUPPORTED_LOCALES, localeLabel } from "@/features/mobile/i18n/translations";
import type { TripVisibility } from "@/features/mobile/mobile-data";
import { transitionScreen } from "@/features/mobile/screen-transition";
import { APP_VERSION, readDefaultVisibility, writeDefaultVisibility } from "@/features/mobile/settings-prefs";
import { LANGUAGE_ROW_LABEL, MenuConfirmDialog, THEME_MODES, openFeedbackForm } from "@/features/mobile/side-menu";
import {
  NOTIFICATION_CATEGORIES,
  readNotificationPrefs,
  writeNotificationPrefs,
  type NotificationPrefs,
} from "@/features/mobile/notifications";
import { CategoryIcon } from "@/features/mobile/notifications-sheet";
import { useTheme } from "@/features/mobile/theme";
import { VISIBILITY_LABEL_KEYS } from "@/features/mobile/visibility-menu";
import { cn } from "@/lib/utils";

const VISIBILITIES: { id: TripVisibility; Icon: typeof GlobeIcon }[] = [
  { id: "public", Icon: GlobeIcon },
  { id: "link", Icon: LinkIcon },
  { id: "private", Icon: LockIcon },
];

// A group of rows under a small heading, on one card with hairlines between.
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5 first:mt-0">
      <h2 className="mb-2 px-1 text-xs font-bold text-muted">{title}</h2>
      <div className="ios-row divide-y divide-[var(--hairline)] overflow-hidden">{children}</div>
    </section>
  );
}

// One setting: a blue icon and the label, then choices under it (children), a value on the right (trailing), or a chevron
// when it opens something (onClick).
function Row({
  icon,
  label,
  children,
  hint,
  onClick,
  trailing,
  danger,
}: {
  icon: ReactNode;
  label: string;
  children?: ReactNode;
  hint?: string;
  onClick?: () => void;
  trailing?: ReactNode;
  danger?: boolean;
}) {
  const head = (
    <>
      <span className={cn("grid h-8 w-8 shrink-0 place-items-center", danger ? "text-danger" : "text-primary")}>{icon}</span>
      <span className={cn("min-w-0 flex-1 truncate text-base font-bold", danger ? "text-danger" : "")}>{label}</span>
      {trailing}
      {onClick && !trailing && <ChevronDownIcon className="h-4 w-4 shrink-0 -rotate-90 text-muted" />}
    </>
  );
  if (onClick) {
    return (
      <button className="flex min-h-14 w-full items-center gap-3 px-4 text-left transition active:bg-black/5" onClick={onClick} type="button">
        {head}
      </button>
    );
  }
  return (
    <div className="px-4 py-3">
      <div className="flex min-h-8 items-center gap-3">{head}</div>
      {hint && <p className="mt-0.5 pl-11 text-xs text-muted">{hint}</p>}
      {children && <div className="mt-2.5 flex flex-wrap gap-2 pl-11">{children}</div>}
    </div>
  );
}

// 설정, the gear at the top right of the profile: the account (who is signed in, sign out, delete the account), new courses'
// visibility, the language and screen mode, the tutorial and feedback form, and the terms, privacy policy and version.
export function SettingsSheet({
  account,
  canDeleteAccount,
  leaving = false,
  onClose,
  onDeleteAccount,
  onSignOut,
  onTutorial,
}: {
  // The signed-in person, or null (the account group is left out).
  account: { name: string; email: string; picture: string } | null;
  // Only when the account is on the server (there is something to delete).
  canDeleteAccount: boolean;
  // Closed from outside (the phone's back): slides away (see useExitPresence).
  leaving?: boolean;
  onClose: () => void;
  // Deletes the account on the server; false when that failed.
  onDeleteAccount: () => Promise<boolean>;
  onSignOut: () => void;
  onTutorial: () => void;
}) {
  const t = useT();
  const { locale, setLocale } = useLocale();
  const { mode, setMode } = useTheme();
  const [confirming, setConfirming] = useState<"tutorial" | "feedback" | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const [defaultVisibility, setDefaultVisibility] = useState<TripVisibility>(() => readDefaultVisibility());
  const [isClosing, setIsClosing] = useState(false);
  const [notifyPrefs, setNotifyPrefs] = useState<NotificationPrefs>(() => readNotificationPrefs());
  const chip = (selected: boolean) =>
    cn("flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold transition active:scale-95", selected ? "bg-primary text-white" : "ios-btn");

  function close() {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(onClose, 240);
  }

  async function deleteAccount() {
    setIsDeleting(true);
    setDeleteError(false);
    const ok = await onDeleteAccount();
    setIsDeleting(false);
    if (!ok) {
      setDeleteError(true);
      setIsConfirmingDelete(false);
    }
  }

  return (
    <div className={cn("absolute inset-0 z-50 flex flex-col bg-background", isClosing || leaving ? "detail-page-out" : "detail-page")}>
      <header className="flex items-center gap-3.5 px-4 pb-3 [padding-top:calc(0.75rem+env(safe-area-inset-top))]">
        <button
          aria-label={t("backAria")}
          className="ios-glass grid h-11 w-11 place-items-center rounded-full text-muted-strong"
          onClick={close}
          type="button"
        >
          <ArrowLeftIcon className="h-[1.375rem] w-[1.375rem]" />
        </button>
        <h1 className="text-lg font-extrabold">{t("tabSettings")}</h1>
      </header>

      <div className="app-scroll-area min-h-0 flex-1 overflow-y-auto px-5 pb-10 pt-3">
        {account && (
          <Group title={t("settingsAccount")}>
            <div className="flex items-center gap-3 px-4 py-3">
              {account.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" referrerPolicy="no-referrer" src={account.picture} />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-strong">
                  <UserIcon className="h-5 w-5" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-bold">{account.name}</span>
                <span className="block truncate text-xs text-muted">
                  {t("settingsGoogleAccount")}
                  {account.email ? ` · ${account.email}` : ""}
                </span>
              </span>
            </div>
          </Group>
        )}

        <Group title={t("settingsDefaultVisibility")}>
          <Row hint={t("settingsDefaultVisibilityHint")} icon={<GlobeIcon className="h-5 w-5" />} label={t("settingsDefaultVisibility")}>
            {VISIBILITIES.map(({ id, Icon }) => (
              <button
                aria-pressed={defaultVisibility === id}
                className={chip(defaultVisibility === id)}
                key={id}
                onClick={() => {
                  setDefaultVisibility(id);
                  writeDefaultVisibility(id);
                }}
                type="button"
              >
                <Icon className="h-4 w-4" />
                {t(VISIBILITY_LABEL_KEYS[id])}
              </button>
            ))}
          </Row>
        </Group>

        {account && (
          <Group title={t("settingsNotifications")}>
            <Row hint={t("settingsNotifHint")} icon={<BellIcon className="h-5 w-5" />} label={t("settingsNotifications")}>
              {NOTIFICATION_CATEGORIES.map((category) => (
                <button
                  aria-pressed={notifyPrefs[category]}
                  className={chip(notifyPrefs[category])}
                  key={category}
                  onClick={() => {
                    const next = { ...notifyPrefs, [category]: !notifyPrefs[category] };
                    setNotifyPrefs(next);
                    writeNotificationPrefs(next);
                  }}
                  type="button"
                >
                  <CategoryIcon category={category} className="h-4 w-4" />
                  {t(category === "follow" ? "notifTabFollow" : category === "reaction" ? "notifTabReaction" : "notifTabComment")}
                </button>
              ))}
            </Row>
          </Group>
        )}

        <Group title={t("settingsDisplay")}>
          <Row icon={<LanguageIcon className="h-[1.375rem] w-[1.375rem]" />} label={LANGUAGE_ROW_LABEL[locale] ?? "Language"}>
            {SUPPORTED_LOCALES.map((option) => (
              <button aria-pressed={locale === option} className={chip(locale === option)} key={option} onClick={() => transitionScreen(() => setLocale(option), "language")} type="button">
                {localeLabel[option]}
              </button>
            ))}
          </Row>
          <Row icon={<ThemeIcon className="h-[1.375rem] w-[1.375rem]" />} label={t("menuTheme")}>
            {THEME_MODES.map((entry) => (
              <button aria-pressed={mode === entry.id} className={chip(mode === entry.id)} key={entry.id} onClick={() => transitionScreen(() => setMode(entry.id), "theme")} type="button">
                {t(entry.labelKey)}
              </button>
            ))}
          </Row>
        </Group>

        <Group title={t("settingsHelp")}>
          <Row icon={<HelpIcon className="h-[1.375rem] w-[1.375rem]" />} label={t("menuTutorial")} onClick={() => setConfirming("tutorial")} />
          <Row icon={<MessageIcon className="h-[1.375rem] w-[1.375rem]" />} label={t("menuFeedback")} onClick={() => setConfirming("feedback")} />
        </Group>

        <Group title={t("settingsInfo")}>
          <Row icon={<InfoIcon className="h-5 w-5" />} label={t("termsLink")} onClick={() => window.open("/terms", "_blank", "noopener")} />
          <Row icon={<LockIcon className="h-5 w-5" />} label={t("privacyLink")} onClick={() => window.open("/privacy", "_blank", "noopener")} />
          <Row
            icon={<InfoIcon className="h-5 w-5" />}
            label={t("settingsVersion")}
            trailing={<span className="text-sm font-semibold text-muted">{APP_VERSION}</span>}
          />
        </Group>

        {/* Signing out and leaving: plain text at the very bottom, out of the way. */}
        {account && (
          <div className="mt-8 flex items-center justify-between px-1">
            <button className="-ml-2 flex items-center gap-1.5 px-2 py-2 text-[0.9375rem] font-bold text-primary" onClick={onSignOut} type="button">
              <LogoutIcon className="h-[1.125rem] w-[1.125rem]" />
              {t("signOut")}
            </button>
            {canDeleteAccount && (
              <button className="-mr-2 px-2 py-2 text-[0.9375rem] font-bold text-danger" onClick={() => setIsConfirmingDelete(true)} type="button">
                {t("settingsDeleteAccount")}
              </button>
            )}
          </div>
        )}
        {deleteError && <p className="mt-1 px-1 text-right text-sm font-semibold text-danger">{t("deleteAccountFailed")}</p>}
      </div>

      {confirming && (
        <MenuConfirmDialog
          kind={confirming}
          onCancel={() => setConfirming(null)}
          onConfirm={() => {
            const which = confirming;
            setConfirming(null);
            if (which === "tutorial") {
              onTutorial();
            } else {
              openFeedbackForm();
            }
          }}
        />
      )}

      {isConfirmingDelete && (
        <div className="sheet-backdrop absolute inset-0 z-[60] grid place-items-center bg-black/35 px-7" onClick={() => !isDeleting && setIsConfirmingDelete(false)} role="presentation">
          <div
            aria-labelledby="delete-confirm-title"
            aria-modal="true"
            className="sheet-panel read-surface w-full max-w-[20rem] rounded-[2rem] p-6 text-center"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-danger/10 text-danger">
              <TrashIcon className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold tracking-tight" id="delete-confirm-title">
              {t("confirmDeleteTitle")}
            </h3>
            <p className="mt-1.5 break-keep text-sm leading-6 text-muted-strong text-balance">{t("confirmDeleteBody")}</p>
            <div className="mt-6 grid gap-2.5">
              <button
                className="h-12 rounded-full bg-danger text-base font-extrabold text-white transition active:scale-[0.98] disabled:opacity-60"
                disabled={isDeleting}
                onClick={() => void deleteAccount()}
                type="button"
              >
                {t("confirmDeleteOk")}
              </button>
              <button
                className="ios-btn h-12 rounded-full text-base font-bold transition active:scale-[0.98]"
                disabled={isDeleting}
                onClick={() => setIsConfirmingDelete(false)}
                type="button"
              >
                {t("cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
