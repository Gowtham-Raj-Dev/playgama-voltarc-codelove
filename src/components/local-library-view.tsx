"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Heart, History, Shuffle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { GameCard, GameCardSkeleton } from "@/components/game-card";
import { CATALOG_META } from "@/lib/catalog";
import { useFavorites, useRecentlyPlayed } from "@/lib/storage";
import { useGameIndex } from "@/lib/use-game-index";
import type { GameCardData } from "@/lib/types";

interface LocalLibraryViewProps {
  mode: "favorites" | "recent";
}

export function LocalLibraryView({ mode }: LocalLibraryViewProps) {
  const router = useRouter();
  const { favorites, clearFavorites, hydrated: favHydrated } = useFavorites();
  const { recentSlugs, clearHistory, hydrated: recentHydrated } = useRecentlyPlayed();

  const slugs = mode === "favorites" ? favorites : recentSlugs;
  const hydrated = mode === "favorites" ? favHydrated : recentHydrated;

  const { games: indexGames, loading } = useGameIndex(slugs.length > 0);
  const [confirmClear, setConfirmClear] = useState(false);

  const games = useMemo(() => {
    if (!indexGames) return [];
    const map = new Map(indexGames.map((g) => [g.slug, g]));
    return slugs.map((s) => map.get(s)).filter((g): g is GameCardData => Boolean(g));
  }, [indexGames, slugs]);

  const isFav = mode === "favorites";
  const Icon = isFav ? Heart : History;

  const openRandom = () => {
    const pool = indexGames ?? CATALOG_META.sections.randomPool;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) router.push(`/game/${pick.slug}/`);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="card-elevation flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF1E42]/12 text-[#FF1E42] ring-1 ring-[#FF1E42]/35">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#FF1E42]">
              {isFav ? "Saved In Browser" : "Play History"}
            </p>
            <h1 className="mt-1 font-heading text-3xl sm:text-4xl font-bold text-ink">
              {isFav ? "Your Favorite Games" : "Recently Played"}
            </h1>
            <p className="mt-1 text-sm text-ink-2">
              {isFav
                ? "Instant access to your bookmarked games stored locally on this device."
                : "Jump right back into games you recently launched."}
            </p>
          </div>
        </div>

        {slugs.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (isFav) clearFavorites();
                    else clearHistory();
                    setConfirmClear(false);
                  }}
                  className="rounded-full bg-[#FF1E42] px-4 py-2 text-xs font-bold text-white hover:bg-[#FF3355]"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-full border border-line px-3 py-2 text-xs text-ink-2"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated px-4 py-2 text-xs font-semibold text-ink-2 hover:border-[#FF1E42]/50 hover:text-[#FF1E42]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {isFav ? "Clear Favorites" : "Clear History"}
              </button>
            )}
          </div>
        )}
      </div>

      {!hydrated || (slugs.length > 0 && loading && !indexGames) ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <GameCardSkeleton key={i} />
          ))}
        </div>
      ) : games.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line-strong bg-surface p-12 text-center space-y-4">
          <Icon className="mx-auto h-10 w-10 text-ink-3" />
          <h2 className="font-heading text-xl font-bold text-ink">
            {isFav ? "No favorite games yet" : "No play history yet"}
          </h2>
          <p className="mx-auto max-w-md text-sm text-ink-2">
            {isFav
              ? "Click the heart button on any game card or game page to keep your top picks one tap away."
              : "Once you press Play on any game, it automatically appears here for quick resume."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/games/"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF1E42] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF3355]"
            >
              <Compass className="h-4 w-4" />
              Explore Games
            </Link>
            <button
              type="button"
              onClick={openRandom}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated px-5 py-2.5 text-xs font-semibold text-ink hover:border-[#FF1E42]/50"
            >
              <Shuffle className="h-4 w-4 text-[#FF1E42]" />
              Random Game
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {games.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
