import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Person } from "@/lib/api";
import { RELATIONSHIPS, TONES } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Draft = Partial<Person> & { name: string };

const empty: Draft = {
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

export function PersonDialog({
  open,
  onOpenChange,
  person,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  person?: Person | null;
}) {
  const [draft, setDraft] = useState<Draft>(empty);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (open) {
      setDraft(person ? { ...empty, ...person } : empty);
      setError(null);
    }
  }, [open, person]);

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");
      const payload = {
        user_id: userId,
        name: draft.name.trim(),
        nickname: draft.nickname || null,
        relationship: draft.relationship || null,
        pronouns: draft.pronouns?.trim() || null,
        phone: draft.phone || null,
        email: draft.email || null,
        photo_url: draft.photo_url || null,
        likes: draft.likes || null,
        favorite_colors: draft.favorite_colors || null,
        hobbies: draft.hobbies || null,
        clothing_size: draft.clothing_size || null,
        notes: draft.notes || null,
        preferred_tone: draft.preferred_tone || null,
      };
      if (person?.id) {
        const { error } = await supabase.from("people").update(payload).eq("id", person.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from("people").insert(payload);
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success(person ? "Pessoa atualizada!" : "Pessoa adicionada!");
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  function field(key: keyof Draft, label: string, placeholder?: string, type = "text") {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={`p-${key}`}>{label}</Label>
        <Input
          id={`p-${key}`}
          type={type}
          value={(draft[key] as string) ?? ""}
          placeholder={placeholder}
          onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
        />
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{person ? "Editar pessoa" : "Nova pessoa"}</DialogTitle>
          <DialogDescription>
            Quanto mais detalhes, mais personalizadas ficam as mensagens.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.name.trim()) {
              setError("Informe o nome da pessoa.");
              return;
            }
            save.mutate();
          }}
        >
          {field("name", "Nome *", "Ex.: Maria Silva")}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("nickname", "Apelido", "Mari")}
            <div className="space-y-1.5">
              <Label htmlFor="p-rel">Relação</Label>
              <select
                id="p-rel"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={draft.relationship ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, relationship: e.target.value }))}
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
            {field("pronouns", "Como devemos nos referir a essa pessoa?", "Ex.: ela/dela, ele/dele, elu/delu...")}
            <p className="text-xs text-muted-foreground">
              Usamos essa informação para que o Lembre-me se refira a essa pessoa do jeito certo,
              nas mensagens e cartões.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("phone", "Telefone", "(11) 90000-0000", "tel")}
            {field("email", "E-mail", "maria@email.com", "email")}
          </div>
          {field("photo_url", "Link da foto", "https://...")}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("likes", "Gostos", "Chocolate, livros...")}
            {field("favorite_colors", "Cores favoritas", "Lilás, verde")}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("hobbies", "Hobbies", "Corrida, jardinagem")}
            {field("clothing_size", "Tamanho de roupa", "M")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-tone">Tom preferido das mensagens</Label>
            <select
              id="p-tone"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.preferred_tone ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, preferred_tone: e.target.value }))}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-notes">Observações</Label>
            <Textarea
              id="p-notes"
              rows={3}
              value={draft.notes ?? ""}
              placeholder="Alergias, presentes que já deu, assuntos favoritos..."
              onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
            />
          </div>

          {error ? (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
