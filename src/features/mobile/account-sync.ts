"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { FeedTrip } from "@/features/mobile/mobile-data";

// Keeps a signed-in person's likes, saves, bookmarked places and confirmed courses in their account
// (the database), so they follow the person to any device. The device copy in localStorage stays the
// working copy: the app reads and writes it as before, and this hook mirrors it to the server.
//
// - Linking: after a Google sign-in (or on a later visit with a valid session cookie) the account is
//   read. The first time an account is linked on this device, what the device already has is added
//   to the account (nothing is lost); after that the account is the source of truth.
// - While linked: id lists are sent as a whole a moment after they change; courses are sent one by
//   one when they are added, changed or removed.
// - Without a database, a session or a network, nothing changes for the person: data stays on the device.

const MERGED_KEY = "tripchain:merged-accounts";
const SEND_DELAY_MS = 1200;

type State = {
  likedIds: Set<string>;
  savedIds: Set<string>;
  bookmarkedPlaceIds: Set<string>;
  publishedTrips: FeedTrip[];
};

type Setters = {
  setLikedIds: Dispatch<SetStateAction<Set<string>>>;
  setSavedIds: Dispatch<SetStateAction<Set<string>>>;
  setBookmarkedPlaceIds: Dispatch<SetStateAction<Set<string>>>;
  setPublishedTrips: Dispatch<SetStateAction<FeedTrip[]>>;
};

type ServerState = {
  likedIds: string[];
  savedIds: string[];
  bookmarkedPlaceIds: string[];
  publishedTrips: FeedTrip[];
};

function mergedAccounts(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(MERGED_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function rememberMerged(sub: string) {
  try {
    window.localStorage.setItem(MERGED_KEY, JSON.stringify([...new Set([...mergedAccounts(), sub])]));
  } catch {
    // best-effort
  }
}

function idSetsBody(state: State, merge = false) {
  return JSON.stringify({
    likedIds: [...state.likedIds],
    savedIds: [...state.savedIds],
    bookmarkedPlaceIds: [...state.bookmarkedPlaceIds],
    ...(merge ? { merge: true } : {}),
  });
}

function tripKey(trip: FeedTrip): string {
  return JSON.stringify([trip.title, trip.description, trip.placeIds, trip.coverPlaceId, trip.coverImage?.length, trip.visibility, trip.translations]);
}

async function putTrip(trip: FeedTrip): Promise<boolean> {
  try {
    const response = await fetch("/api/me/courses", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trip }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function useAccountSync({
  isSignedIn,
  accountSub,
  profileLoaded,
  state,
  setters,
}: {
  isSignedIn: boolean;
  accountSub: string | null;
  profileLoaded: boolean;
  state: State;
  setters: Setters;
}) {
  // "linked" = the server accepted our session and the device has been brought in line with the account.
  const [linked, setLinked] = useState(false);
  // Signed in on this device but the server has no session for it (signed in before the database existed, or the
  // session ran out): nothing is being shared, so the app asks for a fresh sign-in.
  const [sessionMissing, setSessionMissing] = useState(false);
  const stateRef = useRef(state);
  const lastSentSetsRef = useRef<string | null>(null);
  const syncedTripsRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    stateRef.current = state;
  });

  // Link (or re-link after a fresh sign-in) once the device copy has been read from localStorage.
  useEffect(() => {
    if (!profileLoaded || !isSignedIn || !accountSub) {
      return;
    }
    let cancelled = false;
    (async () => {
      let server: ServerState;
      try {
        const response = await fetch("/api/me/state", { cache: "no-store" });
        if (response.status === 401) {
          if (!cancelled) setSessionMissing(true);
          return;
        }
        if (!response.ok) {
          return; // no database or the server is down: stay device-only for now
        }
        server = await response.json();
      } catch {
        return;
      }
      if (cancelled) {
        return;
      }

      const local = stateRef.current;
      const firstTimeHere = !mergedAccounts().includes(accountSub);
      let next: State;
      // Courses that only this device had and that did not reach the server: not counted as sent, so the course
      // sync below tries them again.
      const failedIds = new Set<string>();
      if (firstTimeHere) {
        // Add what this device has to the account; keep everything from both.
        const serverTripIds = new Set(server.publishedTrips.map((trip) => trip.id));
        const localOnlyTrips = local.publishedTrips.filter((trip) => !serverTripIds.has(trip.id));
        next = {
          likedIds: new Set([...server.likedIds, ...local.likedIds]),
          savedIds: new Set([...server.savedIds, ...local.savedIds]),
          bookmarkedPlaceIds: new Set([...server.bookmarkedPlaceIds, ...local.bookmarkedPlaceIds]),
          publishedTrips: [...localOnlyTrips, ...server.publishedTrips],
        };
        try {
          const response = await fetch("/api/me/state", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: idSetsBody(next, true),
          });
          if (!response.ok) {
            return;
          }
        } catch {
          return;
        }
        for (const trip of localOnlyTrips) {
          if (!(await putTrip(trip))) failedIds.add(trip.id);
        }
        if (cancelled) {
          return;
        }
        rememberMerged(accountSub);
      } else {
        // The server is the source of truth, except for courses that exist only here: one that failed to upload
        // (offline, a session that had run out) is kept and sent again rather than dropped from the device.
        const serverTripIds = new Set(server.publishedTrips.map((trip) => trip.id));
        const localOnlyTrips = local.publishedTrips.filter((trip) => trip.isMine && !serverTripIds.has(trip.id));
        for (const trip of localOnlyTrips) {
          if (!(await putTrip(trip))) failedIds.add(trip.id);
        }
        if (cancelled) {
          return;
        }
        next = {
          likedIds: new Set(server.likedIds),
          savedIds: new Set(server.savedIds),
          bookmarkedPlaceIds: new Set(server.bookmarkedPlaceIds),
          publishedTrips: [...localOnlyTrips, ...server.publishedTrips],
        };
      }

      lastSentSetsRef.current = idSetsBody(next);
      syncedTripsRef.current = new Map(
        next.publishedTrips.filter((trip) => !failedIds.has(trip.id)).map((trip) => [trip.id, tripKey(trip)]),
      );
      setters.setLikedIds(next.likedIds);
      setters.setSavedIds(next.savedIds);
      setters.setBookmarkedPlaceIds(next.bookmarkedPlaceIds);
      setters.setPublishedTrips(next.publishedTrips);
      setSessionMissing(false);
      setLinked(true);
    })();
    return () => {
      cancelled = true;
    };
    // setters are stable React state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoaded, isSignedIn, accountSub]);

  // Signed out: stop mirroring.
  useEffect(() => {
    if (!isSignedIn && linked) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLinked(false);
    }
    // Signed out (or about to sign in afresh): a missing session is no longer news.
    if (!isSignedIn && sessionMissing) {
      setSessionMissing(false);
    }
  }, [isSignedIn, linked, sessionMissing]);

  // Id lists: send the whole lists a moment after they change.
  const setsBody = idSetsBody(state);
  useEffect(() => {
    if (!linked || setsBody === lastSentSetsRef.current) {
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/me/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: setsBody,
        });
        if (response.ok) {
          lastSentSetsRef.current = setsBody;
        }
      } catch {
        // offline: the next change sends everything again
      }
    }, SEND_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [linked, setsBody]);

  // Courses: send the ones that are new or changed, remove the ones that are gone.
  useEffect(() => {
    if (!linked) {
      return;
    }
    const synced = syncedTripsRef.current;
    const current = new Map(state.publishedTrips.map((trip) => [trip.id, trip]));
    const timer = window.setTimeout(() => {
      for (const [id, trip] of current) {
        const key = tripKey(trip);
        if (synced.get(id) !== key) {
          synced.set(id, key);
          void putTrip(trip).then((ok) => {
            if (!ok) synced.delete(id);
          });
        }
      }
      for (const id of [...synced.keys()]) {
        if (!current.has(id)) {
          synced.delete(id);
          void fetch(`/api/me/courses?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
        }
      }
    }, SEND_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [linked, state.publishedTrips]);

  return { linked, sessionMissing };
}

export async function signOutOfServer() {
  try {
    await fetch("/api/auth/signout", { method: "POST" });
  } catch {
    // the cookie simply expires later
  }
}
