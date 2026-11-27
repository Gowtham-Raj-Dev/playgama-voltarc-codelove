import type { Metadata } from "next";
import { LocalLibraryView } from "@/components/local-library-view";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Favorites",
  description: "Your saved favorite instant browser games stored locally in your browser.",
  alternates: { canonical: absoluteUrl("/favorites/") },
};

export default function FavoritesPage() {
  return <LocalLibraryView mode="favorites" />;
}
