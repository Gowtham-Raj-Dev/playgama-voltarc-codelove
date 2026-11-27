import { Suspense } from "react";
import type { Metadata } from "next";
import { GamesExplorer } from "@/components/games-explorer";
import { getAllCardGamesSorted } from "@/lib/catalog-server";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trending Games",
  description: "Top-ranked instant browser games gaining momentum right now across 3D, puzzle, action, and arcade genres.",
  alternates: { canonical: absoluteUrl("/trending/") },
};

export default function TrendingPage() {
  const initialGames = getAllCardGamesSorted("popular", 48);

  return (
    <Suspense fallback={<div className="mx-auto max-w-[1440px] px-4 py-12 text-sm text-ink-2">Loading trending games…</div>}>
      <GamesExplorer
        initialGames={initialGames}
        heading="Trending Games"
        subtitle="Top-ranked HTML5 & WebGL games ordered by platform popularity across desktop and mobile."
        defaultSort="popular"
      />
    </Suspense>
  );
}
