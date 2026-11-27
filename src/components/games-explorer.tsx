"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownAZ,
  Box,
  Clock,
  Filter,
  Flame,
  Heart,
  History,
  Monitor,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Smartphone,
  TabletSmartphone,
  Tag,
  X,
} from "lucide-react";
import { GameCard, GameCardSkeleton } from "@/components/game-card";
import { CATALOG_META, formatSlugLabel } from "@/lib/catalog";
import { useFavorites, useRecentSearches, useRecentlyPlayed } from "@/lib/storage";
import { useGameIndex } from "@/lib/use-game-index";
import type { GameCardData } from "@/lib/types";

type SortMode = "popular" | "az" | "newest" | "random";
type OrientationFilter = "all" | "horizontal" | "vertical";

export interface GamesExplorerProps {
  initialGames: GameCardData[];
  heading?: string;
  subtitle?: string;
  defaultSort?: SortMode;
  lockGenre?: string;
}

const SUGGESTIONS = ["3D", "Puzzle", "Obby", "Merge", "Driving", "Mahjong", "Idle", "Cozy"];
const PAGE_SIZE = 36;

export function GamesExplorer(props: GamesExplorerProps) {
  const searchParams = useSearchParams();
  return <GamesExplorerInner key={searchParams.toString()} {...props} />;
}

function GamesExplorerInner({
  initialGames,
  heading = "Explore Games",
  subtitle,
  defaultSort = "popular",
  lockGenre,
}: GamesExplorerProps) {
  const searchParams = useSearchParams();
  const { favorites } = useFavorites();
  const { recentSlugs } = useRecentlyPlayed();
  const { recentSearches, addSearch } = useRecentSearches();

  const { games: loadedGames, loaded: indexLoaded, loading } = useGameIndex(true);
  const allGames = loadedGames ?? initialGames;

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [selectedGenres, setSelectedGenres] = useState<string[]>(() => {
    const g = searchParams.get("genre");
    return lockGenre ? [lockGenre] : g ? [g] : [];
  });
  const [selectedTags, setSelectedTags] = useState<string[]>(() => {
    const t = searchParams.get("tag");
    return t ? [t] : [];
  });
  const [deviceDesktop, setDeviceDesktop] = useState(false);
  const [deviceAndroid, setDeviceAndroid] = useState(false);
  const [deviceIos, setDeviceIos] = useState(false);
  const [orientation, setOrientation] = useState<OrientationFilter>(() => {
    const o = searchParams.get("orientation");
    return o === "vertical" || o === "horizontal" ? o : "all";
  });
  const [onlyWebgl3d, setOnlyWebgl3d] = useState(false);
  const [onlyMobileReady, setOnlyMobileReady] = useState(() => searchParams.get("mobile") === "1");
  const [onlyRecent, setOnlyRecent] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sort, setSort] = useState<SortMode>(defaultSort);
  const [randomSeed, setRandomSeed] = useState(1);

  const [genreSearch, setGenreSearch] = useState("");
  const [tagSearch, setTagSearch] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filterSig = `${query}|${selectedGenres.join(",")}|${selectedTags.join(",")}|${deviceDesktop}|${deviceAndroid}|${deviceIos}|${orientation}|${onlyWebgl3d}|${onlyMobileReady}|${onlyRecent}|${onlyFavorites}|${sort}|${randomSeed}`;
  const [pagination, setPagination] = useState({ sig: filterSig, count: PAGE_SIZE });
  const visibleCount = pagination.sig === filterSig ? pagination.count : PAGE_SIZE;

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const recentSet = useMemo(() => new Set(recentSlugs), [recentSlugs]);

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];

    const matched = allGames.filter((game) => {
      if (lockGenre && !game.genres.includes(lockGenre)) return false;

      if (terms.length > 0) {
        const hay = `${game.title} ${game.shortDesc} ${game.genres.join(" ")} ${(game.tags ?? []).join(" ")}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return false;
      }

      if (!lockGenre && selectedGenres.length > 0) {
        if (!selectedGenres.some((g) => game.genres.includes(g))) return false;
      }

      if (selectedTags.length > 0) {
        const gTags = game.tags ?? [];
        if (!selectedTags.some((t) => gTags.includes(t))) return false;
      }

      if (deviceDesktop && !game.desktop) return false;
      if (deviceAndroid && !game.android) return false;
      if (deviceIos && !game.ios) return false;
      if (onlyMobileReady && !game.mobile) return false;

      if (orientation === "horizontal" && game.orientation === "vertical") return false;
      if (orientation === "vertical" && game.orientation === "horizontal") return false;

      if (
        onlyWebgl3d &&
        !game.genres.includes("3d") &&
        !(game.tags ?? []).includes("webgl-games")
      ) {
        return false;
      }

      if (onlyFavorites && !favSet.has(game.slug)) return false;
      if (onlyRecent && !recentSet.has(game.slug)) return false;

      return true;
    });

    if (sort === "az") {
      return [...matched].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sort === "newest") {
      return [...matched].sort((a, b) => b.idNum - a.idNum);
    }
    if (sort === "random") {
      return [...matched].sort((a, b) => {
        const ha = ((a.idNum * 2654435761 + randomSeed * 97) >>> 0) % 100000;
        const hb = ((b.idNum * 2654435761 + randomSeed * 97) >>> 0) % 100000;
        return ha - hb;
      });
    }
    return [...matched].sort((a, b) => a.rank - b.rank);
  }, [
    allGames,
    lockGenre,
    query,
    selectedGenres,
    selectedTags,
    deviceDesktop,
    deviceAndroid,
    deviceIos,
    onlyMobileReady,
    orientation,
    onlyWebgl3d,
    onlyFavorites,
    onlyRecent,
    favSet,
    recentSet,
    sort,
    randomSeed,
  ]);

  const visibleGames = useMemo(
    () => filteredGames.slice(0, visibleCount),
    [filteredGames, visibleCount]
  );

  const visibleGenres = useMemo(() => {
    const q = genreSearch.trim().toLowerCase();
    const list = q
      ? CATALOG_META.genres.filter(
          (g) => g.label.toLowerCase().includes(q) || g.slug.includes(q)
        )
      : CATALOG_META.genres;
    return list.slice(0, 32);
  }, [genreSearch]);

  const visibleTags = useMemo(() => {
    const q = tagSearch.trim().toLowerCase();
    const list = q
      ? CATALOG_META.tags.filter(
          (t) => t.label.toLowerCase().includes(q) || t.slug.includes(q)
        )
      : CATALOG_META.tags;
    return list.slice(0, 28);
  }, [tagSearch]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    (!lockGenre && selectedGenres.length > 0) ||
    selectedTags.length > 0 ||
    deviceDesktop ||
    deviceAndroid ||
    deviceIos ||
    orientation !== "all" ||
    onlyWebgl3d ||
    onlyMobileReady ||
    onlyRecent ||
    onlyFavorites;

  const clearAllFilters = () => {
    setQuery("");
    if (!lockGenre) setSelectedGenres([]);
    setSelectedTags([]);
    setDeviceDesktop(false);
    setDeviceAndroid(false);
    setDeviceIos(false);
    setOrientation("all");
    setOnlyWebgl3d(false);
    setOnlyMobileReady(false);
    setOnlyRecent(false);
    setOnlyFavorites(false);
  };

  const toggleItem = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const FiltersPanel = (
    <div className="space-y-6">
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">
          Quick Filters
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setOnlyMobileReady((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              onlyMobileReady
                ? "border-[#FF1E42]/60 bg-[#FF1E42]/15 text-[#FF1E42]"
                : "border-line bg-elevated text-ink-2 hover:border-line-strong hover:text-ink"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile Ready
          </button>
          <button
            type="button"
            onClick={() => setOnlyWebgl3d((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              onlyWebgl3d
                ? "border-[#FF1E42]/60 bg-[#FF1E42]/15 text-[#FF1E42]"
                : "border-line bg-elevated text-ink-2 hover:border-line-strong hover:text-ink"
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D WebGL
          </button>
          <button
            type="button"
            onClick={() => setOnlyRecent((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              onlyRecent
                ? "border-[#FF1E42]/60 bg-[#FF1E42]/15 text-[#FF1E42]"
                : "border-line bg-elevated text-ink-2 hover:border-line-strong hover:text-ink"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Recently Played
          </button>
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              onlyFavorites
                ? "border-[#FF1E42]/60 bg-[#FF1E42]/15 text-[#FF1E42]"
                : "border-line bg-elevated text-ink-2 hover:border-line-strong hover:text-ink"
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Favorites
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">
          Device
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Desktop", active: deviceDesktop, toggle: () => setDeviceDesktop((v) => !v), icon: Monitor },
            { label: "Android", active: deviceAndroid, toggle: () => setDeviceAndroid((v) => !v), icon: Smartphone },
            { label: "iOS", active: deviceIos, toggle: () => setDeviceIos((v) => !v), icon: TabletSmartphone },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.toggle}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2 text-[11px] font-medium transition ${
                  item.active
                    ? "border-[#FF1E42]/60 bg-[#FF1E42]/15 text-[#FF1E42]"
                    : "border-line bg-elevated text-ink-2 hover:border-line-strong hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">
          Orientation
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(["all", "horizontal", "vertical"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setOrientation(mode)}
              className={`rounded-xl border py-2 text-xs font-medium capitalize transition ${
                orientation === mode
                  ? "border-[#FF1E42]/60 bg-[#FF1E42] text-white"
                  : "border-line bg-elevated text-ink-2 hover:text-ink"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {!lockGenre && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">
              Genres ({CATALOG_META.totalGenres})
            </p>
            {selectedGenres.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedGenres([])}
                className="text-[11px] text-[#FF1E42] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <input
            type="text"
            value={genreSearch}
            onChange={(e) => setGenreSearch(e.target.value)}
            placeholder="Filter genres…"
            className="w-full rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs text-ink placeholder:text-ink-3 focus:border-[#FF1E42]/50 focus:outline-none"
          />
          <div className="max-h-52 space-y-1 overflow-y-auto pr-1">
            {visibleGenres.map((genre) => {
              const active = selectedGenres.includes(genre.slug);
              return (
                <button
                  key={genre.slug}
                  type="button"
                  onClick={() => toggleItem(selectedGenres, genre.slug, setSelectedGenres)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    active
                      ? "bg-[#FF1E42]/15 font-semibold text-[#FF1E42] ring-1 ring-[#FF1E42]/45"
                      : "text-ink-2 hover:bg-elevated hover:text-ink"
                  }`}
                >
                  <span className="truncate">{genre.label}</span>
                  <span className="font-mono-tech text-[11px] text-ink-3 tabular-nums">{genre.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-3">
            Tags ({CATALOG_META.totalTags})
          </p>
          {selectedTags.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedTags([])}
              className="text-[11px] text-[#FF1E42] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <input
          type="text"
          value={tagSearch}
          onChange={(e) => setTagSearch(e.target.value)}
          placeholder="Filter tags…"
          className="w-full rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs text-ink placeholder:text-ink-3 focus:border-[#FF1E42]/50 focus:outline-none"
        />
        <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
          {visibleTags.map((tag) => {
            const active = selectedTags.includes(tag.slug);
            return (
              <button
                key={tag.slug}
                type="button"
                onClick={() => toggleItem(selectedTags, tag.slug, setSelectedTags)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition ${
                  active
                    ? "border-[#FF1E42]/60 bg-[#FF1E42] text-white"
                    : "border-line bg-elevated text-ink-2 hover:text-ink"
                }`}
              >
                <Tag className="h-2.5 w-2.5" />
                <span>{tag.label}</span>
                <span className="font-mono-tech text-[10px] opacity-70">{tag.count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="card-elevation rounded-3xl border border-line bg-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#FF1E42]">
              {indexLoaded
                ? `${filteredGames.length.toLocaleString()} matching of ${allGames.length.toLocaleString()} games`
                : `${CATALOG_META.totalGames.toLocaleString()} instant browser games`}
            </p>
            <h1 className="mt-1 font-heading text-3xl sm:text-4xl font-bold text-ink">
              {heading}
            </h1>
            {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-ink-2">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "popular", label: "Popular", icon: Flame },
                { id: "az", label: "A–Z", icon: ArrowDownAZ },
                { id: "newest", label: "Recently Added", icon: Clock },
                { id: "random", label: "Random", icon: Shuffle },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = sort === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    if (opt.id === "random") setRandomSeed((s) => s + 1);
                    setSort(opt.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#FF1E42]/70 bg-[#FF1E42] text-white"
                      : "border-line bg-elevated text-ink-2 hover:border-line-strong hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) addSearch(query.trim());
                }}
                placeholder="Search game titles, mechanics, genres, or tags…"
                className="w-full rounded-2xl border border-line bg-canvas py-3 pl-11 pr-10 text-sm text-ink placeholder:text-ink-3 focus:border-[#FF1E42]/60 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-3 hover:bg-elevated hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex lg:hidden items-center gap-2 rounded-2xl border border-line bg-elevated px-4 text-sm font-semibold text-ink"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#FF1E42]" />
              Filters
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-ink-3 mr-1">Try:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s);
                  addSearch(s);
                }}
                className="rounded-full border border-line bg-elevated px-2.5 py-1 text-ink-2 hover:border-[#FF1E42]/50 hover:text-ink"
              >
                {s}
              </button>
            ))}
            {recentSearches.slice(0, 3).map((r) => (
              <button
                key={`recent-${r}`}
                type="button"
                onClick={() => setQuery(r)}
                className="inline-flex items-center gap-1 rounded-full border border-[#FF1E42]/30 bg-[#FF1E42]/10 px-2.5 py-1 text-[#FF1E42] hover:bg-[#FF1E42]/20"
              >
                <History className="h-3 w-3" />
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-3">
            <Filter className="h-3.5 w-3.5" />
            Active:
          </span>
          {query.trim() && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs text-ink hover:bg-surface"
            >
              Search: &ldquo;{query}&rdquo;
              <X className="h-3 w-3" />
            </button>
          )}
          {!lockGenre &&
            selectedGenres.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => toggleItem(selectedGenres, g, setSelectedGenres)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FF1E42]/15 px-3 py-1 text-xs text-[#FF1E42] ring-1 ring-[#FF1E42]/35"
              >
                Genre: {formatSlugLabel(g)}
                <X className="h-3 w-3" />
              </button>
            ))}
          {selectedTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleItem(selectedTags, t, setSelectedTags)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF1E42]/15 px-3 py-1 text-xs text-[#FF1E42] ring-1 ring-[#FF1E42]/35"
            >
              Tag: {formatSlugLabel(t)}
              <X className="h-3 w-3" />
            </button>
          ))}
          {orientation !== "all" && (
            <button
              type="button"
              onClick={() => setOrientation("all")}
              className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs text-ink capitalize"
            >
              {orientation}
              <X className="h-3 w-3" />
            </button>
          )}
          {onlyMobileReady && (
            <button
              type="button"
              onClick={() => setOnlyMobileReady(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs text-ink"
            >
              Mobile Ready
              <X className="h-3 w-3" />
            </button>
          )}
          {onlyWebgl3d && (
            <button
              type="button"
              onClick={() => setOnlyWebgl3d(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs text-ink"
            >
              3D WebGL
              <X className="h-3 w-3" />
            </button>
          )}
          {onlyFavorites && (
            <button
              type="button"
              onClick={() => setOnlyFavorites(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs text-ink"
            >
              Favorites
              <X className="h-3 w-3" />
            </button>
          )}
          {onlyRecent && (
            <button
              type="button"
              onClick={() => setOnlyRecent(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1 text-xs text-ink"
            >
              Recently Played
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold text-ink-2 hover:bg-elevated hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="card-elevation sticky top-20 rounded-3xl border border-line bg-surface p-5">
            {FiltersPanel}
          </div>
        </aside>

        {mobileFiltersOpen && (
          <div className="rounded-3xl border border-line bg-surface p-5 lg:hidden">
            {FiltersPanel}
          </div>
        )}

        <div className="lg:col-span-9 space-y-6">
          {loading && !indexLoaded && filteredGames.length === 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <GameCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line-strong bg-surface p-12 text-center space-y-4">
              <p className="font-heading text-xl font-bold text-ink">No games matched your filters</p>
              <p className="mx-auto max-w-md text-sm text-ink-2">
                Try clearing a tag, switching orientation back to All, or searching a broader keyword.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF1E42] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF3355]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset all filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {visibleGames.map((game) => (
                  <GameCard
                    key={game.slug}
                    game={game}
                    aspect={orientation === "vertical" ? "portrait" : "landscape"}
                  />
                ))}
              </div>

              {visibleCount < filteredGames.length && (
                <div className="flex flex-col items-center gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setPagination({ sig: filterSig, count: visibleCount + PAGE_SIZE })
                    }
                    className="rounded-full border border-line-strong bg-surface px-7 py-3 text-sm font-semibold text-ink transition hover:border-[#FF1E42]/60 hover:bg-elevated"
                  >
                    Load More Games ({(filteredGames.length - visibleCount).toLocaleString()} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
