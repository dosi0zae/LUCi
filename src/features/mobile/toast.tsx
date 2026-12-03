"use client";

import { CheckIcon, InfoIcon } from "@/components/layout/app-icons";
import { cn } from "@/lib/utils";

// A short message that floats up for a moment (copied, shared, saved, changed, or why something could not be done): a
// small frosted-glass pill, centred, with a blue tick for something done or an (i) for a notice. The caller places it
// (`className`: the wrapper's position) and clears it after a couple of seconds.
export function Toast({ className, message, tone = "done" }: { className: string; message: string; tone?: "done" | "notice" }) {
  return (
    <div className={cn("pointer-events-none flex justify-center", className)}>
      <p
        className="share-toast toast-glass flex max-w-full items-center gap-2 rounded-full py-2 pl-2.5 pr-4 text-sm font-semibold text-foreground"
        key={message}
        role="status"
      >
        {tone === "done" ? (
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-white">
            <CheckIcon className="h-3 w-3" />
          </span>
        ) : (
          <InfoIcon className="h-5 w-5 shrink-0 text-muted-strong" />
        )}
        <span className="min-w-0 break-keep">{message}</span>
      </p>
    </div>
  );
}
