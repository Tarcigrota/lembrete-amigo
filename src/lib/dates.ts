export const DATE_TYPES = [
  { value: "aniversario", label: "Aniversário", emoji: "🎂" },
  { value: "casamento", label: "Casamento", emoji: "💍" },
  { value: "namoro", label: "Namoro", emoji: "💗" },
  { value: "formatura", label: "Formatura", emoji: "🎓" },
  { value: "trabalho", label: "Data de trabalho", emoji: "💼" },
  { value: "memoria", label: "Data especial", emoji: "✨" },
] as const;

export const TONES = [
  "carinhoso",
  "engraçado",
  "formal",
  "poético",
  "curto e direto",
  "motivacional",
] as const;

export const RELATIONSHIPS = [
  "Família",
  "Amigo(a)",
  "Parceiro(a)",
  "Colega de trabalho",
  "Cliente",
  "Outro",
] as const;

export function dateTypeLabel(value: string | null | undefined) {
  return DATE_TYPES.find((t) => t.value === value)?.label ?? "Data especial";
}

export function dateTypeEmoji(value: string | null | undefined) {
  return DATE_TYPES.find((t) => t.value === value)?.emoji ?? "✨";
}

function today() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Próxima ocorrência da data (considerando repetição anual). */
export function nextOccurrence(iso: string, repeatsYearly = true): Date {
  const base = parseISODate(iso);
  if (!repeatsYearly) return base;
  const t = today();
  const next = new Date(t.getFullYear(), base.getMonth(), base.getDate());
  if (next < t) next.setFullYear(next.getFullYear() + 1);
  return next;
}

export function daysUntil(date: Date): number {
  const diff = date.getTime() - today().getTime();
  return Math.round(diff / 86400000);
}

export function formatDateLong(date: Date) {
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export function formatDateShort(date: Date) {
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function toISODate(date: Date) {
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function countdownLabel(days: number) {
  if (days === 0) return "É hoje! 🎉";
  if (days === 1) return "Amanhã";
  if (days < 0) return `Há ${Math.abs(days)} dias`;
  return `Em ${days} dias`;
}

export function ageOrYears(iso: string, occurrence: Date) {
  const base = parseISODate(iso);
  const years = occurrence.getFullYear() - base.getFullYear();
  return years > 0 && years < 150 ? years : null;
}

export const CARD_THEMES = [
  { value: "lilas", label: "Lilás", className: "bg-gradient-to-br from-purple-300 to-fuchsia-400" },
  { value: "rosa", label: "Rosa", className: "bg-gradient-to-br from-pink-200 to-rose-400" },
  { value: "pessego", label: "Pêssego", className: "bg-gradient-to-br from-orange-200 to-rose-300" },
  { value: "aurora", label: "Aurora", className: "bg-brand-gradient" },
  { value: "noite", label: "Noite", className: "bg-gradient-to-br from-indigo-500 to-purple-700" },
] as const;

export function cardThemeClass(value: string | null | undefined) {
  return CARD_THEMES.find((t) => t.value === value)?.className ?? CARD_THEMES[0].className;
}
