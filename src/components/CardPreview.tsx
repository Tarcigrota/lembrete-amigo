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

function FrameDecoration({ frameId }: { frameId: string | null | undefined }) {
  const frame = normalizeCardFrame(frameId);
  if (frame === "none") return null;

  if (frame === "minimal") {
    return <span aria-hidden className="pointer-events-none absolute inset-3 rounded-xl border border-current opacity-45" />;
  }

  if (frame === "botanical") {
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] text-current opacity-55">
        <span className="absolute -left-3 -top-2 text-4xl rotate-[-25deg]">❧</span>
        <span className="absolute -bottom-2 -right-3 text-4xl rotate-[155deg]">❧</span>
      </span>
    );
  }

  if (frame === "affectionate") {
    return (
      <span aria-hidden className="pointer-events-none absolute inset-3 rounded-xl border border-current opacity-45">
        <span className="absolute -left-2 -top-3 bg-inherit px-1 text-base">♡</span>
        <span className="absolute -bottom-3 -right-2 bg-inherit px-1 text-base">♡</span>
      </span>
    );
  }

  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] text-current opacity-60">
      <span className="absolute left-3 top-2 text-sm">✦</span>
      <span className="absolute right-4 top-3 text-xs">•</span>
      <span className="absolute bottom-3 left-5 text-xs">•</span>
      <span className="absolute bottom-2 right-3 text-sm">✦</span>
    </span>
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
  const style: CSSProperties | undefined = hasCustomColor
    ? { backgroundColor: customColor }
    : undefined;

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 text-white shadow-lg",
        !hasCustomColor && cardThemeClass(theme),
        className,
      )}
      style={style}
    >
      <FrameDecoration frameId={frameId} />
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