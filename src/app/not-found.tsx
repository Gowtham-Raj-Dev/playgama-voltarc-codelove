import Link from "next/link";
import { Compass, Gamepad2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center space-y-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FF1E42]/40 bg-[#FF1E42]/12 text-[#FF1E42]">
        <Gamepad2 className="h-8 w-8" />
      </div>
      <h1 className="font-heading text-4xl font-bold text-ink">Page Not Found</h1>
      <p className="text-sm sm:text-base text-ink-2">
        That game or category route does not exist. Jump back into the arcade or explore all titles.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#FF1E42] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#FF3355]"
        >
          Back to Discover
        </Link>
        <Link
          href="/games/"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-2.5 text-xs font-semibold text-ink hover:bg-elevated"
        >
          <Compass className="h-4 w-4 text-[#FF1E42]" />
          Explore Games
        </Link>
      </div>
    </div>
  );
}
