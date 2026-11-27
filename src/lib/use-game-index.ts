"use client";

import { useEffect, useState } from "react";
import { fetchGameIndex, getCachedGameIndex } from "@/lib/catalog";
import type { GameCardData } from "@/lib/types";

/** Lazily loads and caches the full 3,074-game client index without cascading renders. */
export function useGameIndex(enabled = true) {
  const [games, setGames] = useState<GameCardData[] | null>(() => getCachedGameIndex());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || games) return;
    let cancelled = false;
    fetchGameIndex()
      .then((list) => {
        if (!cancelled) setGames(list);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, games]);

  return {
    games,
    loaded: Boolean(games),
    loading: enabled && !games && !failed,
  };
}
