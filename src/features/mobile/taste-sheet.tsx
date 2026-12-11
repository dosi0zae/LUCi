"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "@/components/layout/app-icons";
import { useT } from "@/features/mobile/i18n/i18n-context";
import { TASTE_QUESTIONS, type TasteAnswer, type TastePicks, type TasteQuestion } from "@/features/mobile/taste-picks";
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


// The side someone leaned to on each answered question, as short words ("로컬", "한적", "역사").
export function tasteLabels(picks: TastePicks, t: Translate): string[] {
  return TASTE_QUESTIONS.flatMap((question) => {
    const answer = picks.answers[question];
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
  initial,
  onClose,
  onSave,
}: {
  initial: TastePicks | null;
  onClose: () => void;
  onSave: (picks: TastePicks | null) => void;
}) {
  const t = useT();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<TastePicks["answers"]>(initial?.answers ?? {});
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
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
  const question: TasteQuestion = TASTE_QUESTIONS[step];
  const total = TASTE_QUESTIONS.length;

  function answer(value: TasteAnswer | null) {
    if (leaving) return;
    const next = { ...answers };
    if (value) {
      next[question] = value;
    } else {
      delete next[question];
    }
    setAnswers(next);
    setLeaving(value === "a" ? "a" : value === "b" ? "b" : "up");
    window.setTimeout(() => {
      setLeaving(null);
      setDragX(0);
      if (step === total - 1) {
        close(() => onSave({ answers: next }));
      } else {
        setStep(step + 1);
      }
    }, FLY_MS);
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
  const current = answers[question];

  const side = (which: "a" | "b") => {
    const lean = which === "a" ? leanA : leanB;
    const chosen = current === which;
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
    <div className={cn("absolute inset-0 z-50 flex flex-col bg-background", isClosing ? "detail-page-out" : "detail-page")}>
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
        {TASTE_QUESTIONS.map((name, index) => (
          <span className={cn("h-1 flex-1 rounded-full transition-colors", index <= step ? "bg-primary" : "bg-surface-muted")} key={name} />
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-5 pt-6">
        <p className="text-sm text-muted">{t("tasteSwipeHint")}</p>
        <h2 className="mt-1 break-keep text-2xl font-extrabold tracking-tight">{t(`tasteQ_${question}`)}</h2>

        {/* The card, with the next one peeking out behind it. */}
        <div className="relative mt-5 h-80">
          {step < total - 1 && <div aria-hidden="true" className="ios-row absolute inset-x-4 -bottom-2.5 top-2.5 opacity-60" />}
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
        </div>

        {/* The other two ways to answer, side by side right under the card: no lean either way, or not this one. */}
        <div className="mt-6 flex gap-2.5">
          <button
            className={cn("ios-btn h-12 flex-1 rounded-full text-[0.9375rem] font-bold", current === "both" ? "ios-btn-on" : "text-muted-strong")}
            onClick={() => answer("both")}
            type="button"
          >
            {t("tasteBoth")}
          </button>
          <button className="ios-btn h-12 flex-1 rounded-full text-[0.9375rem] font-bold text-muted-strong" onClick={() => answer(null)} type="button">
            {t("tasteSkip")}
          </button>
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
