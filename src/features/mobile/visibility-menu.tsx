"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { CheckIcon, ChevronDownIcon, GlobeIcon, LinkIcon, LockIcon } from "@/components/layout/app-icons";
import type { TripVisibility } from "@/features/mobile/mobile-data";
import { useT } from "@/features/mobile/i18n/i18n-context";
import { MENU_ROW, menuIcon } from "@/features/mobile/menu-styles";
import { haptic, PopOnActive } from "@/features/mobile/motion";
import type { TranslationKey } from "@/features/mobile/i18n/translations";
import { cn } from "@/lib/utils";

export const VISIBILITY_LABEL_KEYS: Record<TripVisibility, TranslationKey> = {
  public: "visibilityPublic",
  link: "visibilityLink",
  private: "visibilityPrivate",
};

const OPTIONS: { id: TripVisibility; labelKey: TranslationKey; Icon: ComponentType<{ className?: string }> }[] = [
  { id: "public", labelKey: "visibilityPublic", Icon: GlobeIcon },
  { id: "link", labelKey: "visibilityLink", Icon: LinkIcon },
  { id: "private", labelKey: "visibilityPrivate", Icon: LockIcon },
];

// Who can see one of your own courses, inside a ⋯ dropdown (`.ios-menu`). One row ("공개 범위 · 전체 공개 ›") that
// folds open in place into the three choices, in a faint well (icon and name, the current one blue and ticked). Picking
// one changes it at once (the tick jumps over with a pop, the row's value changes) and the menu closes a moment later,
// so the change is seen; it used to close on the tap itself.
// Used by the course cards in lists and by the course screen's own menu.
export function VisibilityMenuItems({
  defaultOpen = false,
  onChoose,
  onDone,
  value,
}: {
  // Starts folded open (a menu with nothing else in it, such as a course card's).
  defaultOpen?: boolean;
  onChoose: (visibility: TripVisibility) => void;
  // Called a moment after a choice, to close the menu.
  onDone: () => void;
  value: TripVisibility;
}) {
  const t = useT();
  const [open, setOpen] = useState(defaultOpen);
  const doneTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(doneTimer.current), []);

  function choose(visibility: TripVisibility) {
    window.clearTimeout(doneTimer.current);
    if (visibility !== value) {
      haptic();
      onChoose(visibility);
    }
    doneTimer.current = window.setTimeout(onDone, visibility === value ? 0 : 700);
  }
  const current = OPTIONS.find((option) => option.id === value) ?? OPTIONS[0];

  return (
    <div>
      <button
        aria-expanded={open}
        className={MENU_ROW}
        onClick={() => setOpen((was) => !was)}
        type="button"
      >
        <current.Icon className={menuIcon()} />
        <span className="min-w-0 flex-1 truncate">{t("visibilityMenuHeading")}</span>
        <span className="shrink-0 text-[0.8125rem] font-medium text-muted">{t(current.labelKey)}</span>
        <ChevronDownIcon className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-200", open ? "rotate-180" : "rotate-0")} />
      </button>
      {/* Folds open under the row (grid rows 0fr -> 1fr); closed, it is inert. */}
      <div
        className="grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none"
        inert={!open}
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="action-menu-well mt-1 rounded-[1.25rem] p-1" role="group" aria-label={t("visibilityMenuHeading")}>
          {OPTIONS.map((option) => (
            <button
              aria-pressed={option.id === value}
              className={cn(
                "ios-menu-item flex h-11 w-full items-center gap-3 rounded-2xl px-3 text-left text-[0.9375rem] font-semibold",
                option.id === value ? "text-primary" : "text-foreground",
              )}
              key={option.id}
              onClick={() => choose(option.id)}
              type="button"
            >
              <option.Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
              <span className="min-w-0 flex-1 truncate">{t(option.labelKey)}</span>
              <PopOnActive active={option.id === value}>
                <CheckIcon className={cn("h-4 w-4 shrink-0", option.id === value ? "opacity-100" : "opacity-0")} />
              </PopOnActive>
            </button>
          ))}
          </div>
        </div>
      </div>
    </div>
  );
}
