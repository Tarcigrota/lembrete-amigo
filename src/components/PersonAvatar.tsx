import { usePhotoUrl } from "@/lib/photos";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function PersonAvatar({
  name,
  photoUrl,
  className,
  fallbackClassName,
}: {
  name: string;
  photoUrl?: string | null;
  className?: string;
  fallbackClassName?: string;
}) {
  const src = usePhotoUrl(photoUrl);
  return (
    <Avatar className={cn("size-12", className)}>
      {src ? <AvatarImage src={src} alt={name} /> : null}
      <AvatarFallback className={cn("bg-secondary font-bold text-primary", fallbackClassName)}>
        {name.slice(0, 2).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
