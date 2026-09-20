export const CARD_FRAMES = [
  { value: "none", label: "Sem moldura" },
  { value: "minimal", label: "Minimalista" },
  { value: "botanical", label: "Botânica" },
  { value: "affectionate", label: "Afetiva" },
  { value: "festive", label: "Festiva" },
] as const;

export type CardFrameId = (typeof CARD_FRAMES)[number]["value"];

export const CARD_TEMPLATES = [
  {
    id: "birthday-new-cycle",
    category: "Aniversário",
    emoji: "🎂",
    title: "Feliz novo ciclo!",
    message: "Que seu novo ciclo seja cheio de momentos que façam o coração sorrir.",
    theme: "lilas",
    frameId: "festive",
    access: "standard",
  },
  {
    id: "friendship-presence",
    category: "Carinho e amizade",
    emoji: "❤️",
    title: "Que bom ter você por perto",
    message: "Sua presença torna os dias mais leves e as memórias ainda mais especiais.",
    theme: "rosa",
    frameId: "affectionate",
    access: "standard",
  },
  {
    id: "celebrate-achievement",
    category: "Comemoração",
    emoji: "🎉",
    title: "Um momento para celebrar",
    message: "Que esta conquista abra caminho para muitos outros motivos de alegria.",
    theme: "aurora",
    frameId: "festive",
    access: "standard",
  },
  {
    id: "gratitude-kindness",
    category: "Agradecimento",
    emoji: "🌷",
    title: "Com carinho e gratidão",
    message: "Obrigado por todo cuidado, presença e gentileza que você compartilha.",
    theme: "pessego",
    frameId: "botanical",
    access: "standard",
  },
  {
    id: "special-memory",
    category: "Datas especiais",
    emoji: "✨",
    title: "Para guardar no coração",
    message: "Alguns momentos merecem ser lembrados com todo o carinho do mundo.",
    theme: "noite",
    frameId: "minimal",
    access: "standard",
  },
] as const;

export function normalizeCardFrame(value: string | null | undefined): CardFrameId {
  return CARD_FRAMES.some((frame) => frame.value === value)
    ? (value as CardFrameId)
    : "none";
}

export function isValidCardColor(value: string | null | undefined): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}