import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Person } from "@/lib/api";
import { DATE_TYPES, RELATIONSHIPS } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Draft = {
  mode: "existing" | "new";
  personId: string;
  name: string;
  nickname: string;
  relationship: string;
  pronouns: string;
  likes: string;
  notes: string;
  title: string;
  dateType: string;
  eventDate: string;
  repeatsYearly: boolean;
  reminderDays: number;
};

function emptyDraft(people: Person[]): Draft {
  return {
    mode: people.length > 0 ? "existing" : "new",
    personId: people[0]?.id ?? "",
    name: "",
    nickname: "",
    relationship: "Amigo(a)",
    pronouns: "",
    likes: "",
    notes: "",
    title: "",
    dateType: "aniversario",
    eventDate: "",
    repeatsYearly: true,
    reminderDays: 7,
  };
}

export function QuickReminderDialog({
  open,
  onOpenChange,
  people,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: Person[];
}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(people));
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (open) {
      setDraft(emptyDraft(people));
      setError(null);
    }
  }, [open, people]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");

      let personId = draft.personId;

      if (draft.mode === "new") {
        const { data, error: insertError } = await supabase
          .from("people")
          .insert({
            user_id: userId,
            name: draft.name.trim(),
            nickname: draft.nickname.trim() || null,
            relationship: draft.relationship || null,
            pronouns: draft.pronouns.trim() || null,
            likes: draft.likes.trim() || null,
            notes: draft.notes.trim() || null,
          })
          .select("id")
          .single();
        if (insertError) throw new Error(insertError.message);
        personId = data.id;
      }

      const { error: dateError } = await supabase.from("important_dates").insert({
        user_id: userId,
        person_id: personId || null,
        title: draft.title.trim(),
        date_type: draft.dateType,
        event_date: draft.eventDate,
        repeats_yearly: draft.repeatsYearly,
        reminder_days_before: Number(draft.reminderDays) || 0,
      });
      if (dateError) throw new Error(dateError.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Pronto! Vamos te lembrar dessa data.");
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Lembre-me de uma data</DialogTitle>
          <DialogDescription>
            Escolha quem é a pessoa e a data que você não quer esquecer.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.mode === "existing" && !draft.personId)
              return setError("Escolha uma pessoa ou cadastre uma nova.");
            if (draft.mode === "new" && !draft.name.trim())
              return setError("Informe o nome da pessoa.");
            if (!draft.title.trim()) return setError("Dê um nome para essa data.");
            if (!draft.eventDate) return setError("Escolha a data.");
            save.mutate();
          }}
        >
          <div className="flex gap-2 rounded-xl bg-muted/50 p-1">
            {people.length > 0 ? (
              <Button
                type="button"
                variant={draft.mode === "existing" ? "secondary" : "ghost"}
                className="flex-1"
                onClick={() => set("mode", "existing")}
              >
                Pessoa já cadastrada
              </Button>
            ) : null}
            <Button
              type="button"
              variant={draft.mode === "new" ? "secondary" : "ghost"}
              className="flex-1"
              onClick={() => set("mode", "new")}
            >
              Nova pessoa
            </Button>
          </div>

          {draft.mode === "existing" ? (
            <div className="space-y-1.5">
              <Label htmlFor="q-person">Pessoa</Label>
              <select
                id="q-person"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={draft.personId}
                onChange={(e) => set("personId", e.target.value)}
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-border/70 p-4">
              <div className="space-y-1.5">
                <Label htmlFor="q-name">Nome *</Label>
                <Input
                  id="q-name"
                  value={draft.name}
                  placeholder="Ex.: Maria Silva"
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="q-nick">Apelido</Label>
                  <Input
                    id="q-nick"
                    value={draft.nickname}
                    placeholder="Mari"
                    onChange={(e) => set("nickname", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-rel">Relação</Label>
                  <select
                    id="q-rel"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    value={draft.relationship}
                    onChange={(e) => set("relationship", e.target.value)}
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
                <Label htmlFor="q-pronouns">Como devemos nos referir a essa pessoa?</Label>
                <Input
                  id="q-pronouns"
                  value={draft.pronouns}
                  placeholder="Ex.: ela/dela, ele/dele, elu/delu..."
                  onChange={(e) => set("pronouns", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Usamos essa informação para que o Lembre-me se refira a essa pessoa do jeito
                  certo, nas mensagens e cartões.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-likes">Gostos</Label>
                <Input
                  id="q-likes"
                  value={draft.likes}
                  placeholder="Chocolate, livros..."
                  onChange={(e) => set("likes", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-notes">Informações pessoais</Label>
                <Textarea
                  id="q-notes"
                  rows={3}
                  value={draft.notes}
                  placeholder="Hobbies, assuntos favoritos, alergias..."
                  onChange={(e) => set("notes", e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="space-y-4 rounded-xl border border-border/70 p-4">
            <p className="font-display text-sm font-bold">Primeira data importante</p>
            <div className="space-y-1.5">
              <Label htmlFor="q-title">Título *</Label>
              <Input
                id="q-title"
                value={draft.title}
                placeholder="Aniversário da Maria"
                onChange={(e) => set("title", e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="q-type">Tipo</Label>
                <select
                  id="q-type"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={draft.dateType}
                  onChange={(e) => set("dateType", e.target.value)}
                >
                  {DATE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.emoji} {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="q-date">Data *</Label>
                <Input
                  id="q-date"
                  type="date"
                  value={draft.eventDate}
                  onChange={(e) => set("eventDate", e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
              <Label htmlFor="q-repeat" className="cursor-pointer">
                Repete todos os anos
              </Label>
              <Switch
                id="q-repeat"
                checked={draft.repeatsYearly}
                onCheckedChange={(v) => set("repeatsYearly", v)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="q-days">Avisar com quantos dias de antecedência?</Label>
              <Input
                id="q-days"
                type="number"
                min={0}
                max={365}
                value={draft.reminderDays}
                onChange={(e) => set("reminderDays", Number(e.target.value))}
              />
            </div>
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
