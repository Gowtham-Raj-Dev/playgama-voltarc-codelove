import type { Metadata } from "next";
import { CategoriesDirectory } from "@/components/categories-directory";
import { CATALOG_META } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: `All ${CATALOG_META.totalGenres} Game Categories`,
  description: `Browse all ${CATALOG_META.totalGenres} game genres — Arcade, 3D, Puzzle, Obby, Driving, Cozy, Idle, and more with live game counts.`,
  alternates: { canonical: absoluteUrl("/categories/") },
};

export default function CategoriesPage() {
  return <CategoriesDirectory />;
}
