import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type GenerateInput = {
  personName: string;
  relationship?: string | null;
  pronouns?: string | null;
  occasion: string;
  tone: string;
  details?: string | null;
  length?: "curta" | "media" | "longa";
};

function fallbackMessage(i: GenerateInput) {
  return `Querido(a) ${i.personName}, hoje é um dia muito especial: ${i.occasion}. Que ele seja cheio de carinho, risadas e tudo aquilo que faz o seu coração sorrir. Você é muito importante para mim!`;
}

export const generateMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: GenerateInput) => {
    if (!input?.personName || !input?.occasion) throw new Error("Dados insuficientes");
    return input;
  })
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { content: fallbackMessage(data), fallback: true };

    const sizeHint =
      data.length === "curta"
        ? "no máximo 2 frases"
        : data.length === "longa"
          ? "entre 5 e 7 frases"
          : "entre 3 e 4 frases";

    const prompt = `Escreva uma mensagem em português do Brasil para ${data.personName}${
      data.relationship ? ` (${data.relationship})` : ""
    }.
Ocasião: ${data.occasion}.
Tom desejado: ${data.tone}.
${data.pronouns ? `Pronomes desta pessoa: ${data.pronouns}.` : ""}
${data.details ? `Detalhes pessoais para usar com sutileza: ${data.details}.` : ""}
Regras: seja natural e humano, ${sizeHint}, sem hashtags, sem emojis em excesso (no máximo 2), sem aspas em volta do texto. Quando houver pronomes preenchidos, utilize exclusivamente essa informação. Nunca deduza gênero ou pronomes pelo nome, apelido ou relação; se não houver pronomes informados, escreva de forma neutra. Responda apenas com a mensagem final.`;

    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
        body: JSON.stringify({
          model: "google/gemini-3.8-flash",
          messages: [
            {
              role: "system",
              content:
                "Você é um redator brasileiro especialista em mensagens afetivas e felicitações personalizadas.",
            },
            { role: "user", content: prompt },
          ],
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        if (res.status === 429)
          throw new Error("Muitas gerações agora. Aguarde alguns segundos e tente de novo.");
        if (res.status === 402)
          throw new Error("Os créditos de IA do app acabaram. Adicione créditos para continuar.");
        throw new Error(`Não foi possível gerar a mensagem agora. (${res.status}) ${body.slice(0, 120)}`);
      }

      const json = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = json.choices?.[0]?.message?.content?.trim();
      if (!content) return { content: fallbackMessage(data), fallback: true };
      return { content, fallback: false };
    } catch (error) {
      if (error instanceof Error) throw error;
      throw new Error("Não foi possível gerar a mensagem agora.");
    }
  });
