import type { Metadata } from "next";
import { HomeDiscovery } from "@/components/home-discovery";
import { CATALOG_META } from "@/lib/catalog";
import { absoluteUrl, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE.name} — Discover ${CATALOG_META.totalGames.toLocaleString()} Instant Cloud Arcade Games`,
  description: SITE.description,
  alternates: {
    canonical: absoluteUrl("/"),
  },
};

export default function HomePage() {
  return <HomeDiscovery />;
}
