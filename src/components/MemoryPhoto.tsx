import { Heart, ImageIcon, Sparkles } from "lucide-react";
import { useMemoryPhotoUrl } from "@/lib/memory-photos";
import { cn } from "@/lib/utils";

export function MemoryPhoto({
  photo,
  alt,
  className,
}: {
  photo?: string | null;
  alt: string;
  className?: string;
}) {
  const src = useMemoryPhotoUrl(photo);
  return src ? (
    <img
      src={src}
      alt={alt}
      className={cn("h-full w-full bg-secondary/40 object-contain object-center", className)}
    />
  ) : (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-secondary/70 text-primary",
        className,
      )}
    >
      <div className="absolute -left-6 -top-8 size-28 rounded-full bg-accent/55" aria-hidden />
      <div className="absolute -bottom-10 -right-4 size-32 rounded-full bg-primary/10" aria-hidden />
      <Sparkles className="absolute right-[18%] top-[20%] size-5 text-primary/45" aria-hidden />
      <Heart className="absolute bottom-[19%] left-[17%] size-4 text-accent-foreground/45" aria-hidden />
      <span className="relative flex size-14 items-center justify-center rounded-full border border-primary/15 bg-card/80 shadow-sm">
        <ImageIcon className="size-6" aria-hidden />
      </span>
    </div>
  );
}