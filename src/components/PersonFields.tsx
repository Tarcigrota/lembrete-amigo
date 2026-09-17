import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { RELATIONSHIPS, TONES } from "@/lib/dates";
import { deletePersonPhoto, uploadPersonPhoto, usePhotoUrl } from "@/lib/photos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export type PersonDraft = {
  name: string;
  nickname: string;
  relationship: string;
  pronouns: string;
  phone: string;
  email: string;
  photo_url: string;
  likes: string;
  favorite_colors: string;
  hobbies: string;
  clothing_size: string;
  notes: string;
  preferred_tone: string;
};

export const emptyPersonDraft: PersonDraft = {
  name: "",
  nickname: "",
  relationship: "Amigo(a)",
  pronouns: "",
  phone: "",
  email: "",
  photo_url: "",
  likes: "",
  favorite_colors: "",
  hobbies: "",
  clothing_size: "",
  notes: "",
  preferred_tone: "carinhoso",
};

export function personDraftFrom(person?: Record<string, unknown> | null): PersonDraft {
  if (!person) return emptyPersonDraft;
  const merged = { ...emptyPersonDraft };
  for (const key of Object.keys(emptyPersonDraft) as (keyof PersonDraft)[]) {
    const value = (person as Record<string, unknown>)[key];
    if (typeof value === "string") merged[key] = value;
  }
  return merged;
}

export function personPayload(draft: PersonDraft, userId: string) {
  return {
    user_id: userId,
    name: draft.name.trim(),
    nickname: draft.nickname.trim() || null,
    relationship: draft.relationship || null,
    pronouns: draft.pronouns.trim() || null,
    phone: draft.phone.trim() || null,
    email: draft.email.trim() || null,
    photo_url: draft.photo_url || null,
    likes: draft.likes.trim() || null,
    favorite_colors: draft.favorite_colors.trim() || null,
    hobbies: draft.hobbies.trim() || null,
    clothing_size: draft.clothing_size.trim() || null,
    notes: draft.notes.trim() || null,
    preferred_tone: draft.preferred_tone || null,
  };
}

function PhotoField({
  value,
  name,
  onChange,
}: {
  value: string;
  name: string;
  onChange: (v: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const preview = usePhotoUrl(value || null);

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Escolha um arquivo de imagem.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A imagem deve ter até 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const previous = value;
      const path = await uploadPersonPhoto(file);
      onChange(path);
      await deletePersonPhoto(previous);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível enviar a foto.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="p-photo">Foto</Label>
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          {preview ? <AvatarImage src={preview} alt={name || "Foto da pessoa"} /> : null}
          <AvatarFallback className="bg-secondary text-primary">
            {(name || "?").slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-wrap gap-2">
          <input
            id="p-photo"
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <ImagePlus className="size-4" aria-hidden />
            )}
            {value ? "Substituir foto" : "Adicionar foto"}
          </Button>
          {value ? (
            <Button
              type="button"
              variant="ghost"
              disabled={uploading}
              onClick={() => {
                const previous = value;
                onChange("");
                void deletePersonPhoto(previous);
              }}
            >
              <Trash2 className="size-4" aria-hidden />
              Remover
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Campos únicos de cadastro de pessoa, usados no cadastro/edição e no fluxo rápido. */
export function PersonFields({
  draft,
  onChange,
  showTone = true,
  notesLabel = "Observações",
}: {
  draft: PersonDraft;
  onChange: (patch: Partial<PersonDraft>) => void;
  showTone?: boolean;
  notesLabel?: string;
}) {
  function field(key: keyof PersonDraft, label: string, placeholder?: string, type = "text") {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={`p-${key}`}>{label}</Label>
        <Input
          id={`p-${key}`}
          type={type}
          value={draft[key]}
          placeholder={placeholder}
          onChange={(e) => onChange({ [key]: e.target.value } as Partial<PersonDraft>)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {field("name", "Nome *", "Ex.: Maria Silva")}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("nickname", "Apelido", "Mari")}
        <div className="space-y-1.5">
          <Label htmlFor="p-rel">Relação</Label>
          <select
            id="p-rel"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={draft.relationship}
            onChange={(e) => onChange({ relationship: e.target.value })}
          >
            {RELATIONSHIPS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        {field(
          "pronouns",
          "Como devemos nos referir a essa pessoa?",
          "Ex.: ela/dela, ele/dele, elu/delu...",
        )}
        <p className="text-xs text-muted-foreground">
          Usamos essa informação para que o Lembre-me se refira a essa pessoa do jeito certo, nas
          mensagens e cartões.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("phone", "Telefone", "(11) 90000-0000", "tel")}
        {field("email", "E-mail", "maria@email.com", "email")}
      </div>
      <PhotoField
        value={draft.photo_url}
        name={draft.name}
        onChange={(v) => onChange({ photo_url: v })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {field("likes", "Gostos", "Chocolate, livros...")}
        {field("favorite_colors", "Cores favoritas", "Lilás, verde")}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("hobbies", "Hobbies", "Corrida, jardinagem")}
        {field("clothing_size", "Tamanho de roupa", "M")}
      </div>
      {showTone ? (
        <div className="space-y-1.5">
          <Label htmlFor="p-tone">Tom preferido das mensagens</Label>
          <select
            id="p-tone"
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={draft.preferred_tone}
            onChange={(e) => onChange({ preferred_tone: e.target.value })}
          >
            {TONES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      ) : null}
      <div className="space-y-1.5">
        <Label htmlFor="p-notes">{notesLabel}</Label>
        <Textarea
          id="p-notes"
          rows={3}
          value={draft.notes}
          placeholder="Alergias, presentes que já deu, assuntos favoritos..."
          onChange={(e) => onChange({ notes: e.target.value })}
        />
      </div>
    </div>
  );
}
