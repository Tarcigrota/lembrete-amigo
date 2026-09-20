import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { ImportantDate, Person } from "@/lib/api";
import { DATE_TYPES } from "@/lib/dates";
import { PersonDialog } from "@/components/PersonDialog";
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
  person_id: string;
  title: string;
  date_type: string;
  event_date: string;
  repeats_yearly: boolean;
  reminder_days_before: number;
  notes: string;
};

const empty: Draft = {
  person_id: "",
  title: "",
  date_type: "aniversario",
  event_date: "",
  repeats_yearly: true,
  reminder_days_before: 7,
  notes: "",
};

export function DateDialog({
  open,
  onOpenChange,
  people,
  date,
  defaultPersonId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: Person[];
  date?: ImportantDate | null;
  defaultPersonId?: string;
}) {
  const [draft, setDraft] = useState<Draft>(empty);
  const [error, setError] = useState<string | null>(null);
  const [personOpen, setPersonOpen] = useState(false);
  const [createdPerson, setCreatedPerson] = useState<Person | null>(null);
  const queryClient = useQueryClient();
  const availablePeople = createdPerson && !people.some((person) => person.id === createdPerson.id)
    ? [...people, createdPerson]
    : people;

  useEffect(() => {
    if (!open) return;
    setError(null);
    setCreatedPerson(null);
    if (date) {
      setDraft({
        person_id: date.person_id ?? "",
        title: date.title,
        date_type: date.date_type,
        event_date: date.event_date,
        repeats_yearly: date.repeats_yearly,
        reminder_days_before: date.reminder_days_before,
        notes: date.notes ?? "",
      });
    } else {
      setDraft({ ...empty, person_id: defaultPersonId ?? people[0]?.id ?? "" });
    }
  }, [open, date, defaultPersonId, people]);

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");
      const payload = {
        user_id: userId,
        person_id: draft.person_id,
        title: draft.title.trim(),
        date_type: draft.date_type,
        event_date: draft.event_date,
        repeats_yearly: draft.repeats_yearly,
        reminder_days_before: Number(draft.reminder_days_before) || 0,
        notes: draft.notes || null,
      };
      if (date?.id) {
        const { error } = await supabase.from("important_dates").update(payload).eq("id", date.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from("important_dates").insert(payload);
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success(date ? "Data atualizada!" : "Data importante salva!");
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{date ? "Editar data" : "Nova data importante"}</DialogTitle>
          <DialogDescription>Avisamos você com antecedência no app.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.person_id) return setError("Escolha uma pessoa ou cadastre uma nova.");
            if (!draft.title.trim()) return setError("Dê um nome para essa data.");
            if (!draft.event_date) return setError("Escolha a data.");
            save.mutate();
          }}
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="d-person">Para quem? *</Label>
              <Button type="button" variant="ghost" size="sm" onClick={() => setPersonOpen(true)}>
                Adicionar nova pessoa
              </Button>
            </div>
            <select
              id="d-person"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={draft.person_id}
              onChange={(e) => setDraft((d) => ({ ...d, person_id: e.target.value }))}
            >
              <option value="" disabled>Selecione uma pessoa</option>
              {availablePeople.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="d-title">Título *</Label>
            <Input
              id="d-title"
              value={draft.title}
              placeholder="Aniversário da Maria"
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="d-type">Tipo</Label>
              <select
                id="d-type"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={draft.date_type}
                onChange={(e) => setDraft((d) => ({ ...d, date_type: e.target.value }))}
              >
                {DATE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.emoji} {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="d-date">Data *</Label>
              <Input
                id="d-date"
                type="date"
                value={draft.event_date}
                onChange={(e) => setDraft((d) => ({ ...d, event_date: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
            <Label htmlFor="d-repeat" className="cursor-pointer">
              Repete todos os anos
            </Label>
            <Switch
              id="d-repeat"
              checked={draft.repeats_yearly}
              onCheckedChange={(v) => setDraft((d) => ({ ...d, repeats_yearly: v }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="d-days">Avisar com quantos dias de antecedência?</Label>
            <Input
              id="d-days"
              type="number"
              min={0}
              max={365}
              value={draft.reminder_days_before}
              onChange={(e) =>
                setDraft((d) => ({ ...d, reminder_days_before: Number(e.target.value) }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="d-notes">Observações</Label>
            <Textarea
              id="d-notes"
              rows={3}
              value={draft.notes}
              placeholder="Ideias de presente, quem mais convidar..."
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
        <PersonDialog
          open={personOpen}
          onOpenChange={setPersonOpen}
          onSaved={(person) => {
            setCreatedPerson(person);
            setDraft((current) => ({ ...current, person_id: person.id }));
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
