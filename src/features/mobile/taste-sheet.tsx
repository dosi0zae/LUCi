"use client";

import { Fragment, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CloseIcon } from "@/components/layout/app-icons";
import { useT } from "@/features/mobile/i18n/i18n-context";
import {
  TASTE_COMPANIONS,
  TASTE_QUESTIONS,
  type TasteAnswer,
  type TasteCompanion,
  type TastePicks,
  type TasteQuestion,
} from "@/features/mobile/taste-picks";
import { cn } from "@/lib/utils";

type Translate = ReturnType<typeof useT>;

// Light pictograms for each side of each question, drawn like app-icons (2D stroke, currentColor).
type Picto = (props: { className?: string }) => React.JSX.Element;
const svg = (paths: React.ReactNode): Picto =>
  function Pictogram({ className }) {
    return (
      <svg aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} viewBox="0 0 24 24">
        {paths}
      </svg>
    );
  };
const PICTOS: Record<TasteQuestion, { a: Picto; b: Picto }> = {
  company: {
    // one person / two people
    a: svg(<><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20v-1.2a6.5 6.5 0 0 1 13 0V20" /></>),
    b: svg(<><circle cx="9" cy="8.5" r="2.8" /><path d="M3.5 19.5v-1a5.5 5.5 0 0 1 11 0v1" /><circle cx="16.5" cy="9" r="2.4" /><path d="M16 13.2a4.8 4.8 0 0 1 5 4.8v1.5" /></>),
  },
  fame: {
    // a flame / a small shop with an awning
    a: svg(<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.2 2.4-5 3.6-7.5.5 1.6 1.4 2.6 2.4 3 .2-3.2 1.7-5.6 3.9-7.5-.2 3 1.1 4.6 2.5 6.4 1.1 1.4 1.6 2.6 1.6 4.1 0 4.2-3.1 7.5-7.5 7.5z" />),
    b: svg(<><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5.5 12v8h13v-8" /><path d="M10 20v-4.5h4V20" /></>),
  },
  novelty: {
    // a rocket / a shield with a check
    a: svg(<><path d="M14.5 4.5c2.6-1 4.6-1 5-.5.5.4.5 2.4-.5 5L13 15.5 8.5 11z" /><path d="M8.5 11 5 10.5 7.5 8h4" /><path d="M13 15.5l.5 3.5 2.5-2.5v-4" /><path d="M6 15c-1.5.5-2 2.5-2 5 2.5 0 4.5-.5 5-2" /></>),
    b: svg(<><path d="M12 3 5 6v5.5c0 4.3 3 7.7 7 9.5 4-1.8 7-5.2 7-9.5V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></>),
  },
  mood: {
    // three people / a leaf
    a: svg(<><circle cx="12" cy="7.5" r="2.5" /><path d="M7.5 19v-1.5a4.5 4.5 0 0 1 9 0V19" /><circle cx="5" cy="10" r="2" /><path d="M2 18.5v-1a3.2 3.2 0 0 1 4-3" /><circle cx="19" cy="10" r="2" /><path d="M22 18.5v-1a3.2 3.2 0 0 0-4-3" /></>),
    b: svg(<><path d="M5 19c0-8 5-13 14-14 0 9-5 14-12 14z" /><path d="M5 19c3-4 6-6.5 9-8" /></>),
  },
  era: {
    // a palace roof / city towers
    a: svg(<><path d="M3 9c3 0 6-2 9-5 3 3 6 5 9 5" /><path d="M5 9.5v1.5h14V9.5" /><path d="M6.5 11v8M17.5 11v8M10 11v8M14 11v8" /><path d="M4 19h16" /></>),
    b: svg(<><path d="M4 20V10l4-2v12" /><path d="M8 20V5l6-2v17" /><path d="M14 20V9l6 2v9" /><path d="M3 20h18" /><path d="M10.5 8h1M10.5 11h1M10.5 14h1M16.5 13h1M16.5 16h1" /></>),
  },
  setting: {
    // a tree with the sun / a sofa
    a: svg(<><circle cx="18" cy="5.5" r="2" /><path d="M9 21v-5" /><path d="M9 16c-3 0-5-2-5-4.5S6 7 7 6.5C7.5 4.5 8.5 3 9 3s1.5 1.5 2 3.5c1 .5 3 2.5 3 5S12 16 9 16z" /></>),
    b: svg(<><path d="M5 11V8.5A2.5 2.5 0 0 1 7.5 6h9A2.5 2.5 0 0 1 19 8.5V11" /><path d="M3.5 11A1.5 1.5 0 0 1 5 12.5V15h14v-2.5a1.5 1.5 0 0 1 3 0V17a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-4.5A1.5 1.5 0 0 1 3.5 11z" /><path d="M5 18v2M19 18v2" /></>),
  },
  pace: {
    // a cup with steam / a lightning bolt
    a: svg(<><path d="M4 10h12v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" /><path d="M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5" /></>),
    b: svg(<path d="M13.5 3 5 13.5h6L10 21l8.5-10.5h-6z" />),
  },
};


// Who comes along (the step after "누군가와 함께").
const COMPANION_PICTOS: Record<TasteCompanion, Picto> = {
  // a small group
  friends: svg(<><circle cx="12" cy="7.5" r="2.5" /><path d="M7.5 19v-1.5a4.5 4.5 0 0 1 9 0V19" /><circle cx="5" cy="10" r="2" /><path d="M2 18.5v-1a3.2 3.2 0 0 1 4-3" /><circle cx="19" cy="10" r="2" /><path d="M22 18.5v-1a3.2 3.2 0 0 0-4-3" /></>),
  // a heart
  couple: svg(<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />),
  // a house with a person inside
  family: svg(<><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><circle cx="12" cy="12.5" r="1.8" /><path d="M9 20v-1.5a3 3 0 0 1 6 0V20" /></>),
};

// The steps in order: the questions, with "who comes along" right after company when that was "누군가와 함께".
type Step = TasteQuestion | "companion";
function stepsFor(answers: TastePicks["answers"]): Step[] {
  return TASTE_QUESTIONS.flatMap((question): Step[] => (question === "company" && answers.company === "b" ? ["company", "companion"] : [question]));
}

// The side someone leaned to on each answered question, as short words ("혼자", "로컬", "한적").
export function tasteLabels(picks: TastePicks, t: Translate): string[] {
  return TASTE_QUESTIONS.flatMap((question) => {
    const answer = picks.answers[question];
    if (question === "company" && answer === "b" && picks.companion) return [t(`tasteCompanion_${picks.companion}`)];
    if (answer === "a") return [t(`tasteShortA_${question}`)];
    if (answer === "b") return [t(`tasteShortB_${question}`)];
    return [];
  });
}

// One line that sums the picks up ("로컬·한적·역사 여행자"): the first three leanings.
export function tasteSummary(picks: TastePicks, t: Translate): string {
  return t("tasteSummary", { traits: tasteLabels(picks, t).slice(0, 3).join("·") });
}

const SWIPE_PICK_PX = 80; // a drag past this picks the side it went to
const FLY_MS = 240;

// "나의 취향 찾기": this-or-that questions on a card. Drag the card left or right (or tap a side) to pick; 둘 다 좋아요
// and 건너뛰기 go on without a lean. The back arrow steps back a question. After the last one the picks are handed back.
export function TasteSheet({
  exiting = false,
  initial,
  onClose,
  onSave,
}: {
  // Closed from outside (the phone's back): slides away (see useExitPresence).
  exiting?: boolean;
  initial: TastePicks | null;
  onClose: () => void;
  onSave: (picks: TastePicks | null) => void;
}) {
  const t = useT();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<TastePicks["answers"]>(initial?.answers ?? {});
  const [companion, setCompanion] = useState<TasteCompanion | undefined>(initial?.companion);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  // Questions passed with 건너뛰기 this time, so stepping back to one shows it was skipped (not saved: a skip is just no answer).
  const [skipped, setSkipped] = useState<Set<Step>>(() => new Set());
  // While the card flies off after a pick: which way (and nothing can be picked meanwhile).
  const [leaving, setLeaving] = useState<"a" | "b" | "up" | null>(null);
  // Closing: the screen slides away (like a course screen) before it goes.
  const [isClosing, setIsClosing] = useState(false);
  function close(after: () => void) {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(after, 240);
  }
  const dragRef = useRef<{ startX: number; pointerId: number; moved: boolean } | null>(null);
  const steps = stepsFor(answers);
  const total = steps.length;
  const stepKey: Step = steps[Math.min(step, total - 1)];
  // The question shown (the companion step reads as part of company for the pictures and texts it does not have).
  const question: TasteQuestion = stepKey === "companion" ? "company" : stepKey;

  // Moves on after a pick: the card flies off (left, right or up), then the next step comes, or after the last one the picks go back.
  function advance(nextAnswers: TastePicks["answers"], nextCompanion: TasteCompanion | undefined, fly: "a" | "b" | "up") {
    setLeaving(fly);
    const nextTotal = stepsFor(nextAnswers).length;
    window.setTimeout(() => {
      setLeaving(null);
      setDragX(0);
      if (step >= nextTotal - 1) {
        close(() => onSave(nextCompanion ? { answers: nextAnswers, companion: nextCompanion } : { answers: nextAnswers }));
      } else {
        setStep(step + 1);
      }
    }, FLY_MS);
  }

  function markSkipped(skip: boolean) {
    setSkipped((current) => {
      const updated = new Set(current);
      if (skip) {
        updated.add(stepKey);
      } else {
        updated.delete(stepKey);
      }
      return updated;
    });
  }

  function answer(value: TasteAnswer | null) {
    if (leaving) return;
    if (stepKey === "companion") {
      // 건너뛰기 on "who": no companion.
      setCompanion(undefined);
      markSkipped(true);
      advance(answers, undefined, "up");
      return;
    }
    const next = { ...answers };
    if (value) {
      next[question] = value;
    } else {
      delete next[question];
    }
    // Leaving "누군가와 함께" drops who came along.
    const nextCompanion = question === "company" && next.company !== "b" ? undefined : companion;
    setAnswers(next);
    setCompanion(nextCompanion);
    markSkipped(!value);
    advance(next, nextCompanion, value === "a" ? "a" : value === "b" ? "b" : "up");
  }

  function pickCompanion(value: TasteCompanion) {
    if (leaving) return;
    setCompanion(value);
    markSkipped(false);
    advance(answers, value, "up");
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (leaving) return;
    dragRef.current = { startX: event.clientX, pointerId: event.pointerId, moved: false };
  }
  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      setIsDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // capture is a nicety
      }
    }
    setDragX(dx);
  }
  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.pointerId !== event.pointerId || !drag.moved) return;
    setIsDragging(false);
    // The card is pulled toward the side chosen: left = "a", right = "b".
    if (dragX <= -SWIPE_PICK_PX) {
      answer("a");
    } else if (dragX >= SWIPE_PICK_PX) {
      answer("b");
    } else {
      setDragX(0);
    }
  }

  // Which side the drag leans to, 0..1, to light that side up as the card moves.
  const leanA = Math.min(1, Math.max(0, -dragX / SWIPE_PICK_PX));
  const leanB = Math.min(1, Math.max(0, dragX / SWIPE_PICK_PX));
  const flyX = leaving === "a" ? -480 : leaving === "b" ? 480 : 0;
  const cardStyle = {
    transform: leaving
      ? `translate3d(${flyX}px, ${leaving === "up" ? -40 : 0}px, 0) rotate(${flyX / 24}deg)`
      : `translate3d(${dragX}px, 0, 0) rotate(${dragX / 22}deg)`,
    opacity: leaving ? 0 : 1,
    transition: isDragging ? "none" : `transform ${FLY_MS}ms ease-out, opacity ${FLY_MS}ms ease-out`,
  };
  const current = stepKey === "companion" ? undefined : answers[question];
  const isSkipped = stepKey === "companion" ? !companion && skipped.has(stepKey) : !current && skipped.has(stepKey);
  const nextStep: Step | undefined = steps[step + 1];

  const side = (which: "a" | "b") => {
    const lean = which === "a" ? leanA : leanB;
    // "둘 다 좋아요" lights both sides, so stepping back to it shows what was picked.
    const chosen = current === which || current === "both";
    const Picto = PICTOS[question][which];
    return (
      <button
        className={cn(
          "flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-[1.25rem] px-3 pb-12 pt-4 text-center transition-colors",
          chosen ? "bg-primary/15" : "bg-transparent",
        )}
        onClick={() => answer(which)}
        style={lean > 0 ? { backgroundColor: `color-mix(in srgb, var(--primary) ${Math.round(lean * 18)}%, transparent)` } : undefined}
        type="button"
      >
        <span className="grid h-14 w-14 place-items-center rounded-full bg-surface text-primary">
          <Picto className="h-7 w-7" />
        </span>
        {/* Room for two lines on both sides, so the icons stay level when one label wraps. */}
        <span className="min-h-12 break-keep text-lg font-extrabold leading-6 text-pretty">
          {t(which === "a" ? `tasteA_${question}` : `tasteB_${question}`)}
        </span>
      </button>
    );
  };

  return (
    <div className={cn("absolute inset-0 z-50 flex flex-col bg-background", isClosing || exiting ? "detail-page-out" : "detail-page")}>
      <header className="flex items-center gap-3.5 px-4 pb-3 [padding-top:calc(0.75rem+env(safe-area-inset-top))]">
        {/* Leaves the questions altogether (nothing is saved); stepping back is the 이전 질문 button below. */}
        <button
          aria-label={t("tasteCloseAria")}
          className="ios-glass grid h-11 w-11 place-items-center rounded-full text-muted-strong"
          onClick={() => close(onClose)}
          type="button"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-extrabold">{t("tasteFind")}</h1>
        <span className="ml-auto pr-1 text-sm font-semibold text-muted">{t("tasteStep", { n: step + 1, total })}</span>
      </header>

      {/* Progress: one bar per question. */}
      <div className="flex gap-1.5 px-5">
        {steps.map((name, index) => (
          <span className={cn("h-1 flex-1 rounded-full transition-colors", index <= step ? "bg-primary" : "bg-surface-muted")} key={name} />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-5 pt-6">
        <p className="text-sm text-muted">{t(stepKey === "companion" ? "tasteTapHint" : "tasteSwipeHint")}</p>
        <h2 className="mt-1 break-keep text-2xl font-extrabold tracking-tight">{t(stepKey === "companion" ? "tasteQ_companion" : `tasteQ_${question}`)}</h2>

        {/* The card, with the next one peeking out behind it. */}
        <div className="relative mt-5 h-80">
          {/* The next question, blurred behind; it sharpens and grows into place as this card flies off. */}
          {nextStep && (
            <div
              aria-hidden="true"
              key={`${step}-${nextStep}`}
              className="ios-row ios-row-duel pointer-events-none absolute inset-0 flex items-stretch gap-1 p-2"
              style={{
                transform: leaving ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 0.75rem, 0) scale(0.94)",
                filter: leaving ? "blur(0px)" : "blur(3px)",
                opacity: leaving ? 1 : 0.7,
                transition: `transform ${FLY_MS}ms ease-out, filter ${FLY_MS}ms ease-out, opacity ${FLY_MS}ms ease-out`,
              }}
            >
              {nextStep === "companion" ? (
                <CompanionTiles />
              ) : (["a", "b"] as const).map((which) => {
                const next = nextStep;
                const Picto = PICTOS[next][which];
                return (
                  <span className="flex flex-1 flex-col items-center justify-center gap-3 px-3 pb-12 pt-4 text-center" key={which}>
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-surface text-primary">
                      <Picto className="h-7 w-7" />
                    </span>
                    <span className="min-h-12 break-keep text-lg font-extrabold leading-6 text-pretty">
                      {t(which === "a" ? `tasteA_${next}` : `tasteB_${next}`)}
                    </span>
                  </span>
                );
              })}
            </div>
          )}
          {stepKey === "companion" ? (
            <div className="ios-row ios-row-duel absolute inset-0 flex items-stretch gap-1 p-2" key="companion" style={cardStyle}>
              <CompanionTiles onPick={pickCompanion} value={companion} />
            </div>
          ) : (
          <div
            className="ios-row ios-row-duel absolute inset-0 flex touch-none select-none items-stretch gap-1 p-2"
            key={question}
            onPointerCancel={onPointerUp}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            style={cardStyle}
          >
            {side("a")}
            {/* A faint line between the two sides. */}
            <span aria-hidden="true" className="my-10 w-px shrink-0 bg-gradient-to-b from-transparent via-primary/20 to-transparent" />
            {side("b")}
            {/* Which way to pull for which side. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-between px-[calc(25%-1rem)]">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-primary/30 bg-surface text-primary">
                <ArrowLeftIcon className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-primary/30 bg-surface text-primary">
                <ArrowRightIcon className="h-4 w-4" />
              </span>
            </span>
          </div>
          )}
        </div>

        {/* The other two ways to answer, side by side right under the card: no lean either way, or not this one. */}
        <div className="mt-6 flex gap-2.5">
          <button
            className={cn("ios-btn flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full text-[0.9375rem] font-bold", isSkipped ? "ios-btn-on" : "text-muted-strong")}
            onClick={() => answer(null)}
            type="button"
          >
            {isSkipped && <CheckIcon className="h-4 w-4" />}
            {t(isSkipped ? "tasteSkipped" : "tasteSkip")}
          </button>
          {stepKey !== "companion" && (
            <button
              className={cn("ios-btn flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full text-[0.9375rem] font-bold", current === "both" ? "ios-btn-on" : "text-muted-strong")}
              onClick={() => answer("both")}
              type="button"
            >
              {current === "both" && <CheckIcon className="h-4 w-4" />}
              {t("tasteBoth")}
            </button>
          )}
        </div>

        <div className={cn("mt-auto flex items-center pt-4 [padding-bottom:calc(1rem+env(safe-area-inset-bottom))]", step > 0 ? "justify-start" : "justify-center")}>
          {step > 0 ? (
            <button
              className="-ml-1 flex h-11 items-center gap-1.5 px-1 text-[0.9375rem] font-bold text-primary"
              onClick={() => setStep(step - 1)}
              type="button"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              {t("tastePrev")}
            </button>
          ) : null}
          {initial && step === 0 && (
            <button className="px-3 py-2" onClick={() => close(() => onSave(null))} type="button">
              <span className="text-sm font-semibold text-muted">{t("tasteReset")}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


// The three "who comes along" choices as tiles on the card (tap one; no swiping on this step). Without onPick it is the
// still picture shown blurred behind the card before it.
function CompanionTiles({ onPick, value }: { onPick?: (value: TasteCompanion) => void; value?: TasteCompanion }) {
  const t = useT();
  return (
    <>
      {TASTE_COMPANIONS.map((option, index) => {
        const Picto = COMPANION_PICTOS[option];
        const body = (
          <>
            <span className="grid h-14 w-14 place-items-center rounded-full bg-surface text-primary">
              <Picto className="h-7 w-7" />
            </span>
            <span className="text-lg font-extrabold">{t(`tasteCompanion_${option}`)}</span>
          </>
        );
        const tile = cn(
          "flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-[1.25rem] px-2 text-center transition-colors",
          value === option ? "bg-primary/15" : "bg-transparent",
        );
        return (
          <Fragment key={option}>
            {/* The same faint line as between the two sides of the other questions. */}
            {index > 0 && <span aria-hidden="true" className="my-10 w-px shrink-0 bg-gradient-to-b from-transparent via-primary/20 to-transparent" />}
            {onPick ? (
              <button className={cn(tile, "active:bg-primary/10")} onClick={() => onPick(option)} type="button">
                {body}
              </button>
            ) : (
              <span className={tile}>{body}</span>
            )}
          </Fragment>
        );
      })}
    </>
  );
}
