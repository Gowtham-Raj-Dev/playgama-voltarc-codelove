import Link from "next/link";

interface BrandLogoProps {
  compact?: boolean;
}

/** Original VOLTARC emblem adaptive across Pure Black & Crisp White themes with Red Neon accent. */
export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1E42]/80"
      aria-label="VOLTARC Home"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D0D0F] ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-105 group-hover:ring-[#FF1E42]/60">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:rotate-[-4deg]"
        >
          <path
            d="M4.5 5.5L10.8 19.5L13.6 13.4L19.5 5.5H15.2L11.7 10.7L9.1 5.5H4.5Z"
            fill="url(#voltarc-red-grad)"
          />
          <circle cx="17.8" cy="17.5" r="2.2" fill="#FFFFFF" />
          <defs>
            <linearGradient id="voltarc-red-grad" x1="4.5" y1="5.5" x2="19.5" y2="19.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF4D6D" />
              <stop offset="55%" stopColor="#FF1E42" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>
        </svg>
      </span>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-[1.15rem] font-extrabold tracking-tight text-ink">
            VOLT<span className="text-[#FF1E42]">ARC</span>
          </span>
          <span className="mt-0.5 font-mono-tech text-[9.5px] font-medium uppercase tracking-[0.22em] text-ink-3">
            Cloud Arcade
          </span>
        </div>
      )}
    </Link>
  );
}
