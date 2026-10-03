export const CARD_FRAMES = [
  { value: "none", label: "Sem moldura" },
  { value: "minimal", label: "Minimalista" },
  { value: "botanical", label: "Botânica" },
  { value: "affectionate", label: "Afetiva" },
  { value: "festive", label: "Festiva" },
] as const;

export const PREMIUM_CARD_THEMES = [
  { value: "ameixa", label: "Ameixa", className: "bg-gradient-to-br from-fuchsia-950 to-rose-800" },
  { value: "salvia", label: "Sálvia", className: "bg-gradient-to-br from-emerald-800 to-stone-600" },
  { value: "ceu", label: "Céu", className: "bg-gradient-to-br from-sky-700 to-violet-700" },
  { value: "vinho", label: "Vinho", className: "bg-gradient-to-br from-red-950 to-rose-700" },
  { value: "perola", label: "Pérola", className: "bg-gradient-to-br from-stone-500 to-pink-400" },
] as const;

export const CARD_DECORATIONS = [
  { value: "sparkles", label: "Brilhos" },
  { value: "hearts", label: "Corações" },
  { value: "leaves", label: "Folhas" },
  { value: "stars", label: "Estrelas" },
  { value: "confetti", label: "Festa" },
  { value: "ornaments", label: "Ornamentos" },
] as const;

export type CardDecorationId = (typeof CARD_DECORATIONS)[number]["value"];
export type CardPhotoLayout = "none" | "single" | "duo" | "trio" | "grid";

export type CardFrameId = (typeof CARD_FRAMES)[number]["value"];

export const CARD_TEMPLATES = [
  {
    id: "birthday-new-cycle",
    category: "Aniversário",
    title: "Feliz novo ciclo!",
    message: "Que seu novo ciclo seja cheio de momentos que façam o coração sorrir.",
    theme: "lilas",
    frameId: "festive",
    access: "standard",
  },
  {
    id: "friendship-presence",
    category: "Carinho e amizade",
    title: "Que bom ter você por perto",
    message: "Sua presença torna os dias mais leves e as memórias ainda mais especiais.",
    theme: "rosa",
    frameId: "affectionate",
    access: "standard",
  },
  {
    id: "celebrate-achievement",
    category: "Comemoração",
    title: "Um momento para celebrar",
    message: "Que esta conquista abra caminho para muitos outros motivos de alegria.",
    theme: "aurora",
    frameId: "festive",
    access: "standard",
  },
  {
    id: "gratitude-kindness",
    category: "Agradecimento",
    title: "Com carinho e gratidão",
    message: "Obrigado por todo cuidado, presença e gentileza que você compartilha.",
    theme: "pessego",
    frameId: "botanical",
    access: "standard",
  },
  {
    id: "special-memory",
    category: "Datas especiais",
    title: "Para guardar no coração",
    message: "Alguns momentos merecem ser lembrados com todo o carinho do mundo.",
    theme: "noite",
    frameId: "minimal",
    access: "standard",
  },
] as const;

export const PREMIUM_CARD_TEMPLATES = [
  {
    id: "premium-photo-story",
    category: "História em fotos",
    title: "Nossos momentos favoritos",
    message: "Cada lembrança ao seu lado merece um lugar especial no coração.",
    theme: "ameixa",
    frameId: "minimal",
    photoLayout: "grid" as CardPhotoLayout,
    decorations: ["sparkles"] as CardDecorationId[],
    access: "premium",
  },
  {
    id: "premium-celebration",
    category: "Celebração especial",
    title: "Hoje é dia de celebrar você",
    message: "Que este momento seja tão bonito quanto tudo o que você inspira.",
    theme: "ceu",
    frameId: "festive",
    photoLayout: "trio" as CardPhotoLayout,
    decorations: ["stars", "confetti"] as CardDecorationId[],
    access: "premium",
  },
  {
    id: "premium-botanical-letter",
    category: "Carta botânica",
    title: "Um carinho para guardar",
    message: "Que estas palavras abracem você com toda a delicadeza que merece.",
    theme: "salvia",
    frameId: "botanical",
    photoLayout: "single" as CardPhotoLayout,
    decorations: ["leaves"] as CardDecorationId[],
    access: "premium",
  },
  {
    id: "premium-timeless",
    category: "Memória atemporal",
    title: "Sempre com carinho",
    message: "O tempo passa, mas o afeto encontra novas formas de permanecer.",
    theme: "perola",
    frameId: "affectionate",
    photoLayout: "duo" as CardPhotoLayout,
    decorations: ["hearts", "ornaments"] as CardDecorationId[],
    access: "premium",
  },
] as const;

export function premiumThemeClass(value: string | null | undefined) {
  return PREMIUM_CARD_THEMES.find((theme) => theme.value === value)?.className;
}

export function normalizePhotoLayout(value: string | null | undefined): CardPhotoLayout {
  return ["single", "duo", "trio", "grid"].includes(value ?? "")
    ? (value as CardPhotoLayout)
    : "none";
}

export function normalizeDecorations(values: string[] | null | undefined): CardDecorationId[] {
  return (values ?? []).filter((value): value is CardDecorationId =>
    CARD_DECORATIONS.some((decoration) => decoration.value === value),
  ).slice(0, 3);
}

export function normalizeCardFrame(value: string | null | undefined): CardFrameId {
  return CARD_FRAMES.some((frame) => frame.value === value)
    ? (value as CardFrameId)
    : "none";
}

export function isValidCardColor(value: string | null | undefined): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}