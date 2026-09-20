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
      .select("title, message, theme, custom_color, frame_id, template_id")
      .eq("share_slug", data.slug)
      .maybeSingle();

    if (error) throw new Error("Não foi possível abrir este cartão.");
    return card;
  });