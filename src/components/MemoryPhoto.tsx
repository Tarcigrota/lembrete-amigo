import { ImageIcon } from "lucide-react";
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
    <img src={src} alt={alt} className={cn("h-full w-full object-cover", className)} />
  ) : (
    <div className={cn("flex h-full w-full items-center justify-center bg-secondary/55 text-primary", className)}>
      <ImageIcon className="size-7" aria-hidden />
    </div>
  );
}