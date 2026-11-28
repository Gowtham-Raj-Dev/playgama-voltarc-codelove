import Link from "next/link";

interface BrandLogoProps {
  compact?: boolean;
}

/** Original VOLTARC Volt+Arc emblem adaptive across Pure Black & Crisp White themes with Red Neon accent. */
export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1E42]/80"
      aria-label="VOLTARC Home"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B0B0F] ring-1 ring-[#FF1E42]/35 transition-transform duration-300 group-hover:scale-105 group-hover:ring-[#FF1E42]/70">
        <svg
          width="24"
          height="24"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:scale-105"
        >
          <path
            d="M13 39C18.5 48.5 24.8 52 32 52C39.2 52 45.5 48.5 51 39"
            stroke="url(#voltarc-arc-grad)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M14.5 14H24.2L32 34.5L39.8 14H49.5L35.6 46.5H28.4L14.5 14Z"
            fill="url(#voltarc-red-grad)"
          />
          <path d="M33.5 13L28 24H32.5L30 33L37 21H32.2L33.5 13Z" fill="#FFFFFF" />
          <defs>
            <linearGradient id="voltarc-red-grad" x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF5C77" />
              <stop offset="50%" stopColor="#FF1E42" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
            <linearGradient id="voltarc-arc-grad" x1="14" y1="42" x2="50" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FF99AC" stopOpacity="0.2" />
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
