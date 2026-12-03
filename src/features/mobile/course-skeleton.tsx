"use client";

import { useEffect, useState } from "react";
import { AiSparklesIcon } from "@/components/layout/app-icons";
import { useT } from "@/features/mobile/i18n/i18n-context";

// The pretend stops on the placeholder map draw constellations, one after another, for as long as the course is being
// made: the dots pop in one by one and, as each one lands, a green line runs to it from the dot before, the finished
// figure rests a moment and fades, and the next figure begins. Each point is the CENTRE of a dot, in % of the map (x, y), in drawing order.
const CONSTELLATIONS: [number, number][][] = [
  [[20, 62], [35, 34], [50, 58], [65, 30], [80, 56]], // a W
  [[18, 36], [32, 42], [47, 40], [62, 54], [80, 66]], // a dipper's handle into its bowl
  [[22, 66], [30, 38], [50, 26], [70, 38], [78, 66]], // an arch
  [[50, 24], [72, 44], [58, 72], [34, 62], [28, 36]], // a kite
  [[20, 30], [37, 64], [52, 36], [67, 66], [82, 40]], // a zigzag
];
// One figure's whole life (drawing, resting, fading); matches .constellation's animation in globals.css.
const FIGURE_MS = 3600;
const FIRST_DOT_MS = 250;
const DOT_GAP_MS = 420;
// A line starts once the dot it runs to has popped in (its own draw takes 280 ms, see .constellation-line).
const LINE_AFTER_DOT_MS = 160;

// Shown while a course is being made (a few seconds): the card's own shape, shimmering, with a
// line that says what is happening and green dots popping onto the map one after another.
export function CourseSkeleton() {
  const t = useT();
  const [step, setStep] = useState(0);
  const [figure, setFigure] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setStep((current) => (current + 1) % 3), 2200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setFigure((current) => (current + 1) % CONSTELLATIONS.length), FIGURE_MS);
    return () => window.clearInterval(id);
  }, []);
  const points = CONSTELLATIONS[figure];

  const steps = [t("generatingStep1"), t("generatingStep2"), t("generatingStep3")];

  return (
    <div aria-busy="true" aria-live="polite" className="grid gap-3">
      <article className="ios-card course-skeleton-in p-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-strong">
            <AiSparklesIcon className="h-4 w-4 animate-pulse" />
          </span>
          <p className="step-swap break-keep text-[0.9375rem] font-bold text-muted-strong" key={step}>
            {steps[step]}
          </p>
        </div>

        <div className="skeleton mt-5 h-8 w-3/4 rounded-xl" />
        <div className="skeleton mt-2.5 h-8 w-1/2 rounded-xl" />
        <div className="skeleton mt-3.5 h-4 w-2/5 rounded-lg" />

        <div className="relative mt-5 h-48 overflow-hidden rounded-3xl">
          <div className="skeleton absolute inset-0" />
          {/* Keyed by the figure, so every animation in it starts over with the next one. */}
          <div className="constellation absolute inset-0" key={figure}>
            {/* No viewBox: the ends are given in % of the box itself, so the lines are not stretched and pathLength
                (the dash that draws them) stays true. */}
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full">
              {points.slice(1).map(([x, y], index) => {
                const [fromX, fromY] = points[index];
                return (
                  <line
                    className="constellation-line"
                    key={index}
                    pathLength={1}
                    stroke="#b7e86b"
                    strokeLinecap="round"
                    strokeWidth={4}
                    style={{ animationDelay: `${FIRST_DOT_MS + (index + 1) * DOT_GAP_MS + LINE_AFTER_DOT_MS}ms` }}
                    x1={`${fromX}%`}
                    x2={`${x}%`}
                    y1={`${fromY}%`}
                    y2={`${y}%`}
                  />
                );
              })}
            </svg>
            {points.map(([x, y], index) => (
              <span
                className="skeleton-marker absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#b7e86b] shadow-[0_4px_12px_rgba(11,18,32,0.3)]"
                key={index}
                style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${FIRST_DOT_MS + index * DOT_GAP_MS}ms` }}
              />
            ))}
          </div>
        </div>
      </article>

      {[0, 1, 2].map((index) => (
        <div
          className="ios-row course-skeleton-in flex items-center gap-3 p-3"
          key={index}
          style={{ animationDelay: `${140 + index * 100}ms` }}
        >
          <div className="skeleton h-14 w-14 shrink-0 rounded-2xl" />
          <div className="grid flex-1 gap-2">
            <div className="skeleton h-4 w-2/3 rounded-lg" />
            <div className="skeleton h-3.5 w-1/3 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
