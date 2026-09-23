import { cn } from "@/lib/utils";

type BrandLogoProps = {
  variant?: "horizontal" | "symbol";
  tagline?: boolean;
  inverse?: boolean;
  className?: string;
};

function BrandSymbol({ className, inverse = false }: Pick<BrandLogoProps, "className" | "inverse">) {
  const gradientId = `logo-gradient-${inverse ? "inverse" : "light"}`;

  return (
    <svg
      viewBox="0 0 132 112"
      role="img"
      aria-label="Lembre-me"
      className={cn("block shrink-0", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="18" y1="20" x2="112" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor={inverse ? "currentColor" : "var(--brand-indigo)"} />
          <stop offset="1" stopColor={inverse ? "currentColor" : "var(--brand-lilac)"} />
        </linearGradient>
      </defs>
      <path
        d="M43 89C31 92 20 90 17 84C13 76 25 68 44 65C58 63 76 64 91 60C105 57 114 49 116 42M45 88C56 77 65 62 72 47C79 31 83 15 76 10C69 5 57 14 50 26C42 39 38 55 40 68C43 86 57 99 76 101C91 103 105 98 116 88"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M91 61C86 53 74 57 75 67C76 76 91 84 91 84C91 84 106 76 107 67C108 57 96 53 91 61Z"
        fill="var(--brand-peach)"
      />
    </svg>
  );
}

export function BrandLogo({
  variant = "horizontal",
  tagline = false,
  inverse = false,
  className,
}: BrandLogoProps) {
  if (variant === "symbol") {
    return <BrandSymbol inverse={inverse} className={cn("size-10", className)} />;
  }

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-2.5",
        inverse ? "text-primary-foreground" : "text-landing-heading",
        className,
      )}
      aria-label={tagline ? "Lembre-me — Lembrar também é uma forma de cuidar." : "Lembre-me"}
    >
      <BrandSymbol inverse={inverse} className="h-11 w-[3.25rem]" />
      <span className="min-w-0">
        <span className="block whitespace-nowrap font-display text-xl font-semibold leading-none">
          Lembre-me
        </span>
        {tagline ? (
          <span className="mt-1 block whitespace-nowrap text-[0.48rem] font-semibold uppercase tracking-[0.18em] opacity-70">
            Lembrar também é uma forma de cuidar.
          </span>
        ) : null}
      </span>
    </span>
  );
}