"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { UserIcon } from "@/components/layout/app-icons";

// "받아주기": the landing spot swells a little to catch the picture, which flies in on a low arc; on landing the two settle
// together with a soft springy pulse. The circle keeps its shape all the way (only its size changes).
const FLIGHT_MS = 900;
const TRAVEL = 0.5; // share of the time spent flying; the rest is the settle
const CATCH_SWELL = 0.14;
const ARC_PX = 14;

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

// How big the landing spot is (1 = its real size) at time t: it swells while the picture is on its way, then springs back.
function catchScale(t: number) {
  if (t < TRAVEL) return 1 + CATCH_SWELL * Math.sin((Math.PI / 2) * (t / TRAVEL));
  const q = t - TRAVEL;
  // Damped, and faded to exactly 1 by the end, so nothing jumps when the real picture takes over.
  const left = 1 - q / (1 - TRAVEL);
  return 1 + CATCH_SWELL * Math.exp(-6 * q) * Math.cos(q * 20) * left * left;
}

// A copy of a profile picture that flies from where it was tapped (`from`, in screen coordinates) to the profile's big
// picture (`[data-profile-avatar]` in the frame), caught there (see the top of this file). The target is looked up every frame, so it lands right
// even while the profile slides in. The real picture is hidden until the copy arrives, then the copy goes.
export function AvatarFlight({
  frame,
  from,
  onDone,
  picture,
  target: targetSelector = "[data-profile-avatar]",
}: {
  // Where it lands: your profile's picture by default, or another (someone's profile: "[data-creator-avatar]").
  target?: string;
  frame: HTMLElement | null;
  from: { left: number; top: number; size: number };
  onDone: () => void;
  picture: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const catcherRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || !frame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doneRef.current();
      return;
    }
    let raf = 0;
    let hidden: HTMLElement | null = null;
    const start = performance.now();

    function step(now: number) {
      const target = frame!.querySelector<HTMLElement>(targetSelector);
      if (target && target !== hidden) {
        if (hidden) hidden.style.opacity = "";
        hidden = target;
        target.style.opacity = "0";
      }
      const rect = target?.getBoundingClientRect();
      const to = rect
        ? { left: rect.left, top: rect.top, size: rect.width }
        : { left: frame!.getBoundingClientRect().left + 20, top: 72, size: 64 };
      const t = Math.min(1, (now - start) / FLIGHT_MS);
      const p = Math.min(1, t / TRAVEL);
      const e = easeOutCubic(p);
      const swell = catchScale(t);
      const toX = to.left + to.size / 2;
      const toY = to.top + to.size / 2;
      // The soft disc that "catches" it, at the landing spot (under the picture once it lands).
      const catcher = catcherRef.current;
      if (catcher) {
        const catchSize = to.size * swell;
        catcher.style.opacity = String(Math.min(1, t / 0.15));
        catcher.style.width = `${catchSize}px`;
        catcher.style.height = `${catchSize}px`;
        catcher.style.transform = `translate3d(${toX - catchSize / 2}px, ${toY - catchSize / 2}px, 0)`;
      }
      const size = (from.size + (to.size - from.size) * e) * (t >= TRAVEL ? swell : 1);
      const centerX = from.left + from.size / 2 + (toX - (from.left + from.size / 2)) * e;
      const centerY = from.top + from.size / 2 + (toY - (from.top + from.size / 2)) * e - Math.sin(Math.PI * p) * ARC_PX;
      // The landing is soft: the copy's shadow fades while it settles, the disc fades under it, and over the last part the
      // real picture shows through as the copy fades, so the hand-over has no visible step.
      const settle = t < TRAVEL ? 0 : (t - TRAVEL) / (1 - TRAVEL);
      node!.style.boxShadow = `0 8px 20px rgba(15,23,42,${(0.2 * (1 - settle)).toFixed(3)})`;
      if (catcher && t >= TRAVEL) catcher.style.opacity = String(1 - settle);
      const handOver = Math.max(0, (t - 0.85) / 0.15);
      node!.style.opacity = String(1 - handOver);
      // The real picture comes back fully (under the copy) the moment the hand-over starts; only the copy fades. Fading both
      // at once let the page show through halfway, which read as a blink.
      if (hidden) hidden.style.opacity = handOver > 0 ? "" : "0";
      node!.style.transform = `translate3d(${centerX - size / 2}px, ${centerY - size / 2}px, 0)`;
      node!.style.width = `${size}px`;
      node!.style.height = `${size}px`;
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        if (hidden) hidden.style.opacity = "";
        doneRef.current();
      }
    }
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      if (hidden) hidden.style.opacity = "";
    };
  }, [frame, from, targetSelector]);

  // On the page itself (fixed, in screen coordinates), so no transformed or scrolling box around it can shift it.
  return createPortal(
    <>
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] rounded-full bg-primary-soft opacity-0"
      ref={catcherRef}
    />
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] overflow-hidden rounded-full ring-1 ring-black/10"
      ref={ref}
      style={{ width: from.size, height: from.size, transform: `translate3d(${from.left}px, ${from.top}px, 0)` }}
    >
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" src={picture} />
      ) : (
        <span className="grid h-full w-full place-items-center bg-primary-soft text-primary-strong">
          <UserIcon className="h-1/2 w-1/2" />
        </span>
      )}
    </div>
    </>,
    document.body,
  );
}
