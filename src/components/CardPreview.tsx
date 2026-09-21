import type { CSSProperties, ReactNode } from "react";
import { cardThemeClass } from "@/lib/dates";
import { isValidCardColor, normalizeCardFrame } from "@/lib/card-design";
import { cn } from "@/lib/utils";

type CardPreviewProps = {
  title: string;
  message: string;
  theme?: string | null;
  customColor?: string | null;
  frameId?: string | null;
  footer?: ReactNode;
  className?: string;
  titleClassName?: string;
  messageClassName?: string;
};

type FrameArtworkProps = {
  frameId: string | null | undefined;
  compact?: boolean;
};

export function FrameArtwork({ frameId, compact = false }: FrameArtworkProps) {
  const frame = normalizeCardFrame(frameId);
  if (frame === "none") return null;

  const sharedProps = {
    "aria-hidden": true,
    viewBox: "0 0 400 240",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    className: cn(
      "pointer-events-none absolute inset-0 size-full text-current",
      compact ? "opacity-80" : "opacity-70",
    ),
  };

  if (frame === "minimal") {
    return (
      <svg {...sharedProps} preserveAspectRatio="none">
        <rect x="17" y="17" width="366" height="206" rx="18" stroke="currentColor" strokeWidth="2" />
        <rect x="25" y="25" width="350" height="190" rx="13" stroke="currentColor" strokeWidth="1" opacity=".55" />
        <path d="M17 66V35Q17 17 35 17h31M334 17h31q18 0 18 18v31M383 174v31q0 18-18 18h-31M66 223H35q-18 0-18-18v-31" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="m42 42 7-7 7 7-7 7-7-7Zm302 156 7-7 7 7-7 7-7-7Z" fill="currentColor" />
        <path d="M82 17h45m146 0h45M82 223h45m146 0h45" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
      </svg>
    );
  }

  if (frame === "botanical") {
    return (
      <svg {...sharedProps}>
        <path d="M-8 144C32 125 44 85 73 43c17-25 39-36 71-50M408 95c-43 18-55 60-84 99-18 24-41 34-75 48" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 120C1 110 2 88 5 79c22 4 30 21 19 41ZM43 94c-8-25 10-39 19-43 14 18 7 37-19 43ZM63 62c-1-25 19-35 29-36 9 21-2 38-29 36ZM88 31c7-21 27-23 37-21 1 20-14 30-37 21ZM376 119c24 8 25 31 23 40-22 0-33-16-23-40ZM357 150c10 24-7 39-16 43-15-17-10-37 16-43ZM335 181c2 25-17 36-27 38-10-20 0-38 27-38ZM311 211c-6 22-26 25-36 23-2-20 12-31 36-23Z" fill="currentColor" opacity=".82" />
        <path d="M15 136c18-4 33 2 43 18M51 82c17 0 29 8 35 23M389 103c-18 2-31-5-40-21M349 164c-17-1-28-10-33-25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="104" cy="20" r="4" fill="currentColor" /><circle cx="294" cy="220" r="4" fill="currentColor" />
      </svg>
    );
  }

  if (frame === "affectionate") {
    return (
      <svg {...sharedProps}>
        <path d="M35 58C8 40 18 7 45 20 62-2 91 21 74 45L41 76 35 58ZM365 182c27 18 17 51-10 38-17 22-46-1-29-25l33-31 6 18Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M93 29c4 13 10 19 23 23-13 4-19 10-23 23-4-13-10-19-23-23 13-4 19-10 23-23ZM307 165c3 10 8 15 18 18-10 3-15 8-18 18-3-10-8-15-18-18 10-3 15-8 18-18Z" fill="currentColor" />
        <path d="M18 105c14 1 22 8 25 22M382 135c-14-1-22-8-25-22M125 20h35M240 220h35" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M19 174c20-7 35-4 49 10M381 66c-20 7-35 4-49-10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="76" cy="203" r="5" fill="currentColor" /><circle cx="322" cy="39" r="5" fill="currentColor" />
        <path d="m105 211 6-7 6 7-6 7-6-7Zm178-184 6-7 6 7-6 7-6-7Z" fill="currentColor" opacity=".75" />
      </svg>
    );
  }

  return (
    <svg {...sharedProps}>
      <path d="M5 84c29-7 33-31 16-45-12-10-3-28 15-23 16 5 21-7 18-20M395 156c-29 7-33 31-16 45 12 10 3 28-15 23-16-5-21 7-18 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M68 16c5 16 13 24 29 29-16 5-24 13-29 29-5-16-13-24-29-29 16-5 24-13 29-29ZM332 166c5 16 13 24 29 29-16 5-24 13-29 29-5-16-13-24-29-29 16-5 24-13 29-29Z" fill="currentColor" />
      <path d="m126 13 7 13 14 2-10 10 2 15-13-7-13 7 2-15-10-10 14-2 7-13ZM274 187l7 13 14 2-10 10 2 15-13-7-13 7 2-15-10-10 14-2 7-13Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m360 38 12 8-10 12M40 202l-12-8 10-12M190 18l6 15M210 222l-6-15M382 96l-15 6M18 144l15-6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="171" cy="24" r="5" fill="currentColor" /><circle cx="229" cy="216" r="5" fill="currentColor" /><circle cx="377" cy="127" r="5" fill="currentColor" /><circle cx="23" cy="113" r="5" fill="currentColor" />
      <path d="M305 20c19 9 24 23 15 42M95 220c-19-9-24-23-15-42" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function CardPreview({
  title,
  message,
  theme,
  customColor,
  frameId,
  footer,
  className,
  titleClassName,
  messageClassName,
}: CardPreviewProps) {
  const hasCustomColor = isValidCardColor(customColor);
  const normalizedFrame = normalizeCardFrame(frameId);
  const style: CSSProperties | undefined = hasCustomColor
    ? { backgroundColor: customColor }
    : undefined;

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-white shadow-lg",
        normalizedFrame === "minimal" && "px-14 py-16",
        !hasCustomColor && cardThemeClass(theme),
        className,
      )}
      style={style}
    >
      <FrameArtwork frameId={normalizedFrame} />
      <div className="relative z-10">
        <p className={cn("font-display text-xl font-semibold", titleClassName)}>
          {title || "Título do cartão"}
        </p>
        <p className={cn("mt-3 text-sm whitespace-pre-line opacity-95", messageClassName)}>
          {message || "Sua mensagem aparece aqui."}
        </p>
      </div>
      {footer ? <div className="relative z-10 mt-4">{footer}</div> : null}
    </div>
  );
}