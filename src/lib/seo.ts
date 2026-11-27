import type { Metadata } from "next";
import { CATALOG_META } from "@/lib/catalog";
import { absoluteUrl, SITE } from "@/lib/site";

export const DEFAULT_OG_IMAGE = {
  url: CATALOG_META.heroGames[0]?.preview || "/icon.svg",
  width: 1200,
  height: 630,
  alt: `${SITE.name} — ${SITE.tagline}`,
};

export const ROBOTS: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

/** Clamp meta descriptions cleanly at sentence or word boundary under ~160 chars. */
export function clampDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max);
  const sentenceEnd = head.lastIndexOf(". ");
  if (sentenceEnd >= 100) return head.slice(0, sentenceEnd + 1);
  const lastSpace = head.lastIndexOf(" ");
  return `${(lastSpace > 60 ? head.slice(0, lastSpace) : head).replace(/[,;:—-]+$/, "")}…`;
}

/** Build BreadcrumbList JSON-LD for rich search snippets. */
export function breadcrumbJsonLd(crumbs: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Discover", path: "/" }, ...crumbs].map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
