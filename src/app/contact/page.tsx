import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { absoluteUrl, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE.name} (${SITE.domainName}).`,
  alternates: { canonical: absoluteUrl("/contact/") },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <div className="card-elevation rounded-3xl border border-line bg-surface p-8 space-y-5">
        <p className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#FF1E42]">Contact</p>
        <h1 className="font-heading text-3xl font-bold text-ink">Get in Touch</h1>
        <p className="text-sm sm:text-base text-ink-2">
          Have feedback on a game, broken embed report, or partnership inquiry for {SITE.domainName}? Reach out anytime.
        </p>
        <a
          href={`mailto:${SITE.email}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF1E42] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#FF3355]"
        >
          <Mail className="h-4 w-4" />
          {SITE.email}
        </a>
      </div>
    </div>
  );
}
