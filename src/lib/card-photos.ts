import { supabase } from "@/integrations/supabase/client";

export const CARD_PHOTO_BUCKET = "card-photos";
export const MAX_CARD_PHOTOS = 4;

export type CardPhoto = {
  id: string;
  card_id: string;
  user_id: string;
  storage_path: string;
  position: number;
  url?: string | null;
};

export async function resolveCardPhotoUrl(path: string) {
  const { data, error } = await supabase.storage.from(CARD_PHOTO_BUCKET).createSignedUrl(path, 60 * 60);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function getCardPhotos(cardId: string): Promise<CardPhoto[]> {
  const { data, error } = await supabase
    .from("card_photos")
    .select("*")
    .eq("card_id", cardId)
    .order("position");
  if (error) throw new Error(error.message);
  return Promise.all((data ?? []).map(async (photo) => ({
    ...photo,
    url: await resolveCardPhotoUrl(photo.storage_path),
  })));
}

export async function uploadCardPhoto(file: File, cardId: string, position: number): Promise<CardPhoto> {
  if (!file.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Cada foto pode ter no máximo 8 MB.");

  const { data } = await supabase.auth.getUser();
  const userId = data.user?.id;
  if (!userId) throw new Error("Sessão expirada. Entre novamente.");
  const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const storagePath = `${userId}/${cardId}/${crypto.randomUUID()}.${extension || "jpg"}`;
  const uploaded = await supabase.storage.from(CARD_PHOTO_BUCKET).upload(storagePath, file, {
    contentType: file.type || "image/jpeg",
    upsert: false,
  });
  if (uploaded.error) throw new Error(uploaded.error.message);

  const inserted = await supabase.from("card_photos").insert({
    user_id: userId,
    card_id: cardId,
    storage_path: storagePath,
    position,
  }).select("*").single();
  if (inserted.error) {
    await supabase.storage.from(CARD_PHOTO_BUCKET).remove([storagePath]);
    throw new Error(inserted.error.message);
  }
  return { ...inserted.data, url: URL.createObjectURL(file) };
}

export async function deleteCardPhoto(photo: Pick<CardPhoto, "id" | "storage_path">) {
  const { error } = await supabase.from("card_photos").delete().eq("id", photo.id);
  if (error) throw new Error(error.message);
  const removed = await supabase.storage.from(CARD_PHOTO_BUCKET).remove([photo.storage_path]);
  if (removed.error) throw new Error(removed.error.message);
}

export async function deleteCardPhotoFiles(cardId: string) {
  const { data, error } = await supabase.from("card_photos").select("storage_path").eq("card_id", cardId);
  if (error) throw new Error(error.message);
  const paths = (data ?? []).map((photo) => photo.storage_path);
  if (paths.length) {
    const removed = await supabase.storage.from(CARD_PHOTO_BUCKET).remove(paths);
    if (removed.error) throw new Error(removed.error.message);
  }
}

export async function reorderCardPhotos(photos: CardPhoto[]) {
  for (let index = 0; index < photos.length; index += 1) {
    const temporaryPosition = index + MAX_CARD_PHOTOS;
    const temporary = await supabase.from("card_photos").update({ position: temporaryPosition }).eq("id", photos[index].id);
    if (temporary.error) throw new Error(temporary.error.message);
  }
  for (let index = 0; index < photos.length; index += 1) {
    const updated = await supabase.from("card_photos").update({ position: index }).eq("id", photos[index].id);
    if (updated.error) throw new Error(updated.error.message);
  }
}