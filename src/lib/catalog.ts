import catalogMetaJson from "@/data/generated/catalog-meta.json";
import { withBasePath } from "@/lib/site";
import type { CatalogMeta, CompactIndexGame, GameCardData, GenreMeta } from "@/lib/types";

export const CATALOG_META = catalogMetaJson as CatalogMeta;

const GENRE_MAP = new Map<string, GenreMeta>(
  CATALOG_META.genres.map((g) => [g.slug, g])
);

const SPECIAL_LABELS: Record<string, string> = {
  "3d": "3D",
  "1v1": "1v1",
  io: ".io Games",
  rpg: "RPG",
  pvp: "PvP",
  pve: "PvE",
  gta: "GTA Style",
  "match-3": "Match 3",
  "co-op": "Co-op",
  "two-player": "2 Player",
  "point-and-click": "Point & Click",
  "first-person-shooter": "FPS",
  "tower-defense": "Tower Defense",
};

/** Format a genre or tag slug into a clean human-readable label. */
export function formatSlugLabel(slug: string): string {
  const fromMeta = GENRE_MAP.get(slug);
  if (fromMeta) return fromMeta.label;
  if (SPECIAL_LABELS[slug]) return SPECIAL_LABELS[slug];
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

/** Look up genre metadata by slug. */
export function getGenreMeta(slug: string): GenreMeta | undefined {
  return GENRE_MAP.get(slug);
}

/** Decode a compact index entry into full GameCardData. */
export function decodeIndexGame(entry: CompactIndexGame): GameCardData {
  return {
    slug: entry.s,
    title: entry.t,
    shortDesc: entry.d,
    genres: entry.g,
    tags: entry.tg,
    preview: entry.p,
    icon: entry.ic,
    desktop: Boolean(entry.pl & 1),
    android: Boolean(entry.pl & 2),
    ios: Boolean(entry.pl & 4),
    mobile: Boolean(entry.pl & 6),
    orientation: entry.o === "b" ? "both" : entry.o === "v" ? "vertical" : "horizontal",
    iap: entry.iap === 1,
    rank: entry.r,
    idNum: entry.n,
  };
}

let cachedIndexPromise: Promise<GameCardData[]> | null = null;
let cachedIndexArray: GameCardData[] | null = null;

/**
 * Fetch and cache the full client-side catalog index (/data/games-index.json) once per session.
 */
export async function fetchGameIndex(): Promise<GameCardData[]> {
  if (cachedIndexArray) return cachedIndexArray;
  if (!cachedIndexPromise) {
    cachedIndexPromise = fetch(withBasePath("/data/games-index.json"))
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load games index (${res.status})`);
        return res.json() as Promise<CompactIndexGame[]>;
      })
      .then((compact) => {
        const decoded = compact.map(decodeIndexGame);
        cachedIndexArray = decoded;
        return decoded;
      })
      .catch((err) => {
        cachedIndexPromise = null;
        throw err;
      });
  }
  return cachedIndexPromise;
}

/** Synchronously return the cached index if already fetched. */
export function getCachedGameIndex(): GameCardData[] | null {
  return cachedIndexArray;
}

/** Parse plain description text into clean paragraphs, removing raw <strong> tags safely. */
export function parseDescriptionParagraphs(rawText: string): Array<{ text: string; isHeading: boolean }> {
  if (!rawText) return [];
  const cleaned = rawText
    .replace(/<\/?strong>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\r\n/g, "\n")
    .trim();

  return cleaned
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const isHeading =
        block.length < 48 &&
        !block.endsWith(".") &&
        !block.endsWith("!") &&
        !block.startsWith("•") &&
        !block.startsWith("A:");
      return { text: block, isHeading };
    });
}
