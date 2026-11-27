import type { Metadata } from "next";
import { LocalLibraryView } from "@/components/local-library-view";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Recently Played",
  description: "Resume games you recently played directly in your browser.",
  alternates: { canonical: absoluteUrl("/recently-played/") },
};

export default function RecentlyPlayedPage() {
  return <LocalLibraryView mode="recent" />;
}
