import type { Metadata } from "next";
import Link from "next/link";
import { Layers } from "lucide-react";
import { GameCard } from "@/components/game-card";
import { CATALOG_META } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Curated Game Collections",
  description: "Explore curated collections: 3D Worlds, Mobile Portrait Essentials, Cozy Merge Retreats, Brain & Logic Vault, Asphalt & Stunts, and Obby Parkour.",
  alternates: { canonical: absoluteUrl("/collections/") },
};

export default function CollectionsPage() {
  return (
    <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <div className="card-elevation rounded-3xl border border-line bg-surface p-6 sm:p-10 space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#FF1E42]/40 bg-[#FF1E42]/10 px-3 py-1 text-xs font-semibold text-[#FF1E42]">
          <Layers className="h-3.5 w-3.5" />
          Curated Playlists
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink">
          Editorial Collections
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-ink-2">
          Hand-grouped themed playlists drawn from {CATALOG_META.totalGames.toLocaleString()} live games so you can match the mood fast.
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          {CATALOG_META.collections.map((col) => (
            <a
              key={col.slug}
              href={`#${col.slug}`}
              className="rounded-full border border-line bg-elevated px-3.5 py-1.5 text-xs font-medium text-ink-2 hover:border-[#FF1E42]/50 hover:text-ink"
            >
              {col.title}
            </a>
          ))}
        </div>
      </div>

      <div className="space-y-14">
        {CATALOG_META.collections.map((col) => {
          const isPortrait = col.slug === "mobile-portrait-arcade";
          const exploreLink =
            col.slug === "top-3d-worlds"
              ? "/category/3d/"
              : col.slug === "mobile-portrait-arcade"
              ? "/games/?orientation=vertical"
              : col.slug === "cozy-merge-escapes"
              ? "/category/cozy/"
              : col.slug === "mind-and-logic-vault"
              ? "/category/puzzle/"
              : col.slug === "speed-and-asphalt"
              ? "/category/driving/"
              : "/category/obby/";

          return (
            <section
              id={col.slug}
              key={col.slug}
              className="card-elevation scroll-mt-24 space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#FF1E42]">
                    {col.count.toLocaleString()} Games in Theme
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-ink">
                    {col.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-2">{col.subtitle}</p>
                </div>
                <Link
                  href={exploreLink}
                  className="rounded-full border border-line bg-elevated px-4 py-2 text-xs font-semibold text-ink hover:border-[#FF1E42]/60 hover:text-[#FF1E42]"
                >
                  Open full collection →
                </Link>
              </div>

              <div
                className={`grid gap-4 ${
                  isPortrait
                    ? "grid-cols-2 sm:grid-cols-4 lg:grid-cols-8"
                    : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                }`}
              >
                {col.games.map((game) => (
                  <GameCard
                    key={game.slug}
                    game={game}
                    aspect={isPortrait ? "portrait" : "landscape"}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
