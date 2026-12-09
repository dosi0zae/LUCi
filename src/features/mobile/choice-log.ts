// Records a person's pick between alternatives, so the choices can later rank places and courses against each other:
// which one was taken (`pickedId`) over which ones were on offer (`otherIds`). Sent to the log sheet through /api/log;
// fire-and-forget, nothing personal goes along.
//   swap: an alternative replaced a stop (otherIds[0] is the stop it replaced, the rest were shown and left)
//   add:  an alternative was added next to the stop (same order)
//   duel: one of two courses was picked in the explore feed's "둘 중 어디?" card
export type ChoiceAction = "swap" | "add" | "duel";

export function logChoice(action: ChoiceAction, pickedId: string, otherIds: string[]) {
  try {
    void fetch("/api/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "choice", action, placeIds: [pickedId, ...otherIds] }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // A lost choice row is not worth bothering anyone about.
  }
}
