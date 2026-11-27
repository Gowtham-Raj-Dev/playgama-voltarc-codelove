import { Suspense } from "react";
import type { Metadata } from "next";
import { GamesExplorer } from "@/components/games-explorer";
import { CATALOG_META } from "@/lib/catalog";
import { getAllCardGamesSorted } from "@/lib/catalog-server";
import { absoluteUrl, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `Explore ${CATALOG_META.totalGames.toLocaleString()} Free Browser Games`,
  description: `Filter ${CATALOG_META.totalGames.toLocaleString()} free instant games across ${CATALOG_META.totalGenres} genres and ${CATALOG_META.totalTags} tags by platform, screen orientation, and category.`,
  alternates: { canonical: absoluteUrl("/games/") },
  openGraph: {
    title: `Explore ${CATALOG_META.totalGames.toLocaleString()} Games | ${SITE.name}`,
    description: `Instant multi-filter game explorer across ${CATALOG_META.totalGenres} genres.`,
    url: absoluteUrl("/games/"),
  },
};

export default function GamesPage() {
  const initialGames = getAllCardGamesSorted("popular", 48);

  return (
    <Suspense fallback={<div className="mx-auto max-w-[1440px] px-4 py-12 text-sm text-ink-2">Loading games explorer…</div>}>
      <GamesExplorer
        initialGames={initialGames}
        heading="Explore Games"
        subtitle={`Search and filter across ${CATALOG_META.totalGames.toLocaleString()} HTML5, 3D WebGL, and mobile-ready games spanning ${CATALOG_META.totalGenres} genres.`}
      />
    </Suspense>
  );
}
