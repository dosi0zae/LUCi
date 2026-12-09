"use client";

import { useEffect, useRef, useState } from "react";
import {
  loadKakaoMaps,
  type KakaoCustomOverlay,
  type KakaoMap,
  type KakaoMapsApi,
  type KakaoPolyline,
} from "@/features/mobile/kakao-loader";
import type { MobilePlace } from "@/features/mobile/mobile-data";

// A small map at the top of a course stop's alternatives panel, so the list and the map are seen together: the stop (its
// number), the stops before and after it (faded, with the walk between them dashed) and the alternatives as A, B, C, fitted
// to the stop and its alternatives. Tapping a letter (or its row in the list) picks it: the letter turns blue and the place's
// name shows above it; tapping the name opens the place. The map is fixed (no drag or zoom), as it sits in a scrolling page.

export const SWAP_LABELS = ["A", "B", "C", "D", "E"];
const PRIMARY = "#4f8df7";
const STOP_GREEN = "#b7e86b";

type SwapMiniMapProps = {
  stop: MobilePlace;
  stopNumber: number;
  previous?: MobilePlace;
  next?: MobilePlace;
  alternatives: MobilePlace[];
  // Names in the viewer's language, by place id.
  names: Record<string, string>;
  focusedId: string | null;
  onFocus: (id: string) => void;
  onOpenPlace: (id: string) => void;
};

function stopMarker(label: string, faded: boolean) {
  const marker = document.createElement("div");
  marker.textContent = label;
  Object.assign(marker.style, {
    display: "grid",
    placeItems: "center",
    width: faded ? "20px" : "26px",
    height: faded ? "20px" : "26px",
    borderRadius: "999px",
    background: STOP_GREEN,
    color: "#0b1220",
    fontWeight: "900",
    fontSize: faded ? "10px" : "12px",
    border: "2px solid white",
    boxShadow: "0 3px 10px rgba(11, 18, 32, 0.35)",
    opacity: faded ? "0.55" : "1",
  });
  return marker;
}

function letterMarker(label: string, focused: boolean, onTap: () => void) {
  const marker = document.createElement("button");
  marker.type = "button";
  marker.textContent = label;
  Object.assign(marker.style, {
    display: "grid",
    placeItems: "center",
    width: focused ? "28px" : "24px",
    height: focused ? "28px" : "24px",
    borderRadius: "999px",
    background: focused ? PRIMARY : "white",
    color: focused ? "white" : PRIMARY,
    fontWeight: "900",
    fontSize: "11px",
    border: `2px solid ${focused ? "white" : PRIMARY}`,
    boxShadow: "0 3px 10px rgba(11, 18, 32, 0.35)",
    cursor: "pointer",
    padding: "0",
    transition: "width 150ms, height 150ms",
  });
  marker.addEventListener("click", (event) => {
    event.stopPropagation();
    onTap();
  });
  return marker;
}

function nameBubble(name: string, onTap: () => void) {
  const bubble = document.createElement("button");
  bubble.type = "button";
  bubble.textContent = `${name} ›`;
  Object.assign(bubble.style, {
    maxWidth: "180px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    marginBottom: "20px",
    padding: "5px 10px",
    borderRadius: "999px",
    background: "rgba(11, 18, 32, 0.86)",
    color: "white",
    fontSize: "12px",
    fontWeight: "700",
    border: "0",
    boxShadow: "0 4px 14px rgba(11, 18, 32, 0.3)",
    cursor: "pointer",
  });
  bubble.addEventListener("click", (event) => {
    event.stopPropagation();
    onTap();
  });
  return bubble;
}

export function SwapMiniMap({
  alternatives,
  focusedId,
  names,
  next,
  onFocus,
  onOpenPlace,
  previous,
  stop,
  stopNumber,
}: SwapMiniMapProps) {
  const appKey = process.env.NEXT_PUBLIC_KAKAO_MAP_APP_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<KakaoMap | null>(null);
  const mapsRef = useRef<KakaoMapsApi | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(!appKey);
  // The latest handlers, read by the markers' click listeners (which are made once per draw).
  const handlersRef = useRef({ onFocus, onOpenPlace });
  useEffect(() => {
    handlersRef.current = { onFocus, onOpenPlace };
  });

  useEffect(() => {
    if (!appKey || !containerRef.current || mapRef.current) {
      return;
    }
    let cancelled = false;
    loadKakaoMaps(appKey)
      .then((maps) => {
        if (cancelled || !containerRef.current) {
          return;
        }
        mapsRef.current = maps;
        mapRef.current = new maps.Map(containerRef.current, {
          center: new maps.LatLng(stop.lat, stop.lng),
          draggable: false,
          level: 4,
          scrollwheel: false,
        });
        mapRef.current.setZoomable(false);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appKey]);

  // Fit to the stop and its alternatives whenever they change (not when the focus moves, so the map holds still).
  const fitKey = [stop.id, ...alternatives.map((place) => place.id)].join(",");
  useEffect(() => {
    const maps = mapsRef.current;
    const map = mapRef.current;
    if (!ready || !maps || !map) {
      return;
    }
    map.relayout();
    const bounds = new maps.LatLngBounds();
    [stop, ...alternatives].forEach((place) => bounds.extend(new maps.LatLng(place.lat, place.lng)));
    map.setBounds(bounds, 36);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, fitKey]);

  // Markers, the dashed walk and the name bubble.
  useEffect(() => {
    const maps = mapsRef.current;
    const map = mapRef.current;
    if (!ready || !maps || !map) {
      return;
    }
    const overlays: KakaoCustomOverlay[] = [];
    const lines: KakaoPolyline[] = [];
    const at = (place: MobilePlace) => new maps.LatLng(place.lat, place.lng);
    const add = (content: HTMLElement, place: MobilePlace, zIndex: number, yAnchor = 0.5) => {
      const overlay = new maps.CustomOverlay({ clickable: true, content, position: at(place), xAnchor: 0.5, yAnchor, zIndex });
      overlay.setMap(map);
      overlays.push(overlay);
    };

    const walk = [previous, stop, next].filter((place): place is MobilePlace => Boolean(place));
    if (walk.length > 1) {
      const line = new maps.Polyline({
        path: walk.map(at),
        strokeColor: STOP_GREEN,
        strokeOpacity: 0.7,
        strokeStyle: "shortdash",
        strokeWeight: 4,
      });
      line.setMap(map);
      lines.push(line);
    }
    if (previous) {
      add(stopMarker(String(stopNumber - 1), true), previous, 5);
    }
    if (next) {
      add(stopMarker(String(stopNumber + 1), true), next, 5);
    }
    add(stopMarker(String(stopNumber), false), stop, 10);
    alternatives.forEach((place, index) => {
      const focused = place.id === focusedId;
      add(letterMarker(SWAP_LABELS[index] ?? "+", focused, () => handlersRef.current.onFocus(place.id)), place, focused ? 30 : 20);
      if (focused) {
        add(nameBubble(names[place.id] ?? place.name, () => handlersRef.current.onOpenPlace(place.id)), place, 40, 1);
      }
    });

    return () => {
      overlays.forEach((overlay) => overlay.setMap(null));
      lines.forEach((line) => line.setMap(null));
    };
  }, [ready, stop, stopNumber, previous, next, alternatives, focusedId, names]);

  if (failed) {
    return null;
  }
  return (
    <div className="relative mb-3 h-44 overflow-hidden rounded-2xl bg-surface-muted">
      <div className="h-full w-full" ref={containerRef} />
    </div>
  );
}
