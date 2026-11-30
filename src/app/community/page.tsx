import type { Metadata } from "next";
import CommunityBoard from "@/components/CommunityBoard";
import { absoluteUrl, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Community Messages — Game Requests & Arcade Feedback",
  description: `Request new browser games, report broken embeds, or share feedback for ${SITE.name} (${SITE.domainName}).`,
  alternates: { canonical: absoluteUrl("/community/") },
};

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <CommunityBoard
        site="voltarc.codelove.in"
        siteName="VOLTARC Arcade"
        subtitle="Request new HTML5/WebGL games, report broken or slow games, or share arcade feature ideas. Replies from Gowtham appear right here."
        topics={["Game Request", "Broken Game", "Mobile Controls", "Arcade Features", "Performance"]}
        placeholder="Which game would you like added to VOLTARC, or is any game not loading properly?"
        theme="auto"
        accent="#FF1E42"
        accentInk="#ffffff"
      />
    </div>
  );
}
