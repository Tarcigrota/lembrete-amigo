import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PHOTO_BUCKET = "person-photos";

/** Valores antigos são URLs completas; novos uploads guardam o caminho no Storage. */
export function isStoredPhoto(value?: string | null): boolean {
  return !!value && !/^(https?:|data:|blob:)/i.test(value);
}

export async function resolvePhotoUrl(value?: string | null): Promise<string | null> {
  if (!value) return null;
  if (!isStoredPhoto(value)) return value;
  const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrl(value, 60 * 60);
  return data?.signedUrl ?? null;
}

/** Devolve uma URL exibível para o valor salvo em people.photo_url. */
export function usePhotoUrl(value?: string | null): string | null {
  const stored = isStoredPhoto(value);
  const query = useQuery({
    queryKey: ["photo-url", value],
    queryFn: () => resolvePhotoUrl(value),
    enabled: stored,
    staleTime: 30 * 60 * 1000,
  });
  if (!value) return null;
  return stored ? (query.data ?? null) : value;
}

export async function uploadPersonPhoto(file: File): Promise<string> {
  const { data: session } = await supabase.auth.getUser();
  const userId = session.user?.id;
  if (!userId) throw new Error("Sessão expirada. Entre novamente.");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function deletePersonPhoto(value?: string | null): Promise<void> {
  if (!isStoredPhoto(value)) return;
  await supabase.storage.from(PHOTO_BUCKET).remove([value as string]);
}
