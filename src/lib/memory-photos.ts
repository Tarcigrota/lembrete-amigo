import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const MEMORY_PHOTO_BUCKET = "memory-photos";

export async function resolveMemoryPhotoUrl(value?: string | null): Promise<string | null> {
  if (!value) return null;
  const { data, error } = await supabase.storage
    .from(MEMORY_PHOTO_BUCKET)
    .createSignedUrl(value, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

export function useMemoryPhotoUrl(value?: string | null): string | null {
  const query = useQuery({
    queryKey: ["memory-photo-url", value],
    queryFn: () => resolveMemoryPhotoUrl(value),
    enabled: Boolean(value),
    staleTime: 30 * 60 * 1000,
  });
  return value ? (query.data ?? null) : null;
}

export async function uploadMemoryPhoto(file: File): Promise<string> {
  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) throw new Error("Sessão expirada. Entre novamente.");

  const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${userId}/${crypto.randomUUID()}.${extension || "jpg"}`;
  const { error } = await supabase.storage.from(MEMORY_PHOTO_BUCKET).upload(path, file, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function deleteMemoryPhoto(value?: string | null): Promise<void> {
  if (!value) return;
  const { error } = await supabase.storage.from(MEMORY_PHOTO_BUCKET).remove([value]);
  if (error) throw new Error(error.message);
}