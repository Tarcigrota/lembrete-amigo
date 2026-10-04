import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const sharedCardInput = z.object({
  slug: z.string().regex(/^[a-f0-9]{16}$/),
});

export const getSharedCard = createServerFn({ method: "GET" })
  .inputValidator((input) => sharedCardInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: card, error } = await supabaseAdmin
      .from("cards")
      .select("id, title, message, theme, custom_color, frame_id, template_id, photo_layout, decorative_elements")
      .eq("share_slug", data.slug)
      .maybeSingle();

    if (error) throw new Error("Não foi possível abrir este cartão.");
    if (!card) return null;
    const { data: photos, error: photosError } = await supabaseAdmin
      .from("card_photos")
      .select("storage_path, position")
      .eq("card_id", card.id)
      .order("position");
    if (photosError) throw new Error("Não foi possível abrir as fotos deste cartão.");
    const paths = (photos ?? []).map((photo) => photo.storage_path);
    const signed = paths.length
      ? await supabaseAdmin.storage.from("card-photos").createSignedUrls(paths, 60 * 60)
      : { data: [], error: null };
    if (signed.error) throw new Error("Não foi possível abrir as fotos deste cartão.");
    return {
      ...card,
      photos: (signed.data ?? []).map((photo) => photo.signedUrl).filter(Boolean),
    };
  });