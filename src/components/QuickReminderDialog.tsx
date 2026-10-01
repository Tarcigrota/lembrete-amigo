import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Person } from "@/lib/api";
import { assertCanCreatePerson, isPeopleLimitError } from "@/lib/entitlements";
import { Link } from "@tanstack/react-router";
import { DATE_TYPES } from "@/lib/dates";
import {
  PersonFields,
  emptyPersonDraft,
  personPayload,
  type PersonDraft,
} from "@/components/PersonFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type DateDraft = {
  title: string;
  dateType: string;
  eventDate: string;
  repeatsYearly: boolean;
  reminderDays: number;
};

const emptyDateDraft: DateDraft = {
  title: "",
  dateType: "aniversario",
  eventDate: "",
  repeatsYearly: true,
  reminderDays: 7,
};

export function QuickReminderDialog({
  open,
  onOpenChange,
  people,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: Person[];
}) {
  const [mode, setMode] = useState<"existing" | "new">(people.length > 0 ? "existing" : "new");
  const [personId, setPersonId] = useState(people[0]?.id ?? "");
  const [person, setPerson] = useState<PersonDraft>(emptyPersonDraft);
  const [dateDraft, setDateDraft] = useState<DateDraft>(emptyDateDraft);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (open) {
      setMode(people.length > 0 ? "existing" : "new");
      setPersonId(people[0]?.id ?? "");
      setPerson(emptyPersonDraft);
      setDateDraft(emptyDateDraft);
      setError(null);
      setLimitReached(false);
    }
  }, [open, people]);

  const set = <K extends keyof DateDraft>(key: K, value: DateDraft[K]) =>
    setDateDraft((d) => ({ ...d, [key]: value }));

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");

      let targetPersonId = personId;

      if (mode === "new") {
        await assertCanCreatePerson();
        const { data, error: insertError } = await supabase
          .from("people")
          .insert(personPayload(person, userId))
          .select("id")
          .single();
        if (insertError) throw new Error(insertError.message);
        targetPersonId = data.id;
      }

      if (!targetPersonId) throw new Error("Escolha uma pessoa ou cadastre uma nova.");

      const { error: dateError } = await supabase.from("important_dates").insert({
        user_id: userId,
        person_id: targetPersonId,
        title: dateDraft.title.trim(),
        date_type: dateDraft.dateType,
        event_date: dateDraft.eventDate,
        repeats_yearly: dateDraft.repeatsYearly,
        reminder_days_before: Number(dateDraft.reminderDays) || 0,
      });
      if (dateError) throw new Error(dateError.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Pronto! Vamos te lembrar dessa data.");
      onOpenChange(false);
    },
    onError: (e: Error) => {
      setError(e.message);
      setLimitReached(isPeopleLimitError(e));
    },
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
            if (mode === "existing" && !personId)
              return setError("Escolha uma pessoa ou cadastre uma nova.");
            if (mode === "new" && !person.name.trim())
              return setError("Informe o nome da pessoa.");
            if (!dateDraft.title.trim()) return setError("Dê um nome para essa data.");
            if (!dateDraft.eventDate) return setError("Escolha a data.");
            save.mutate();
          }}
        >
          <div className="flex gap-2 rounded-xl bg-muted/50 p-1">
            {people.length > 0 ? (
              <Button
                type="button"
                variant={mode === "existing" ? "secondary" : "ghost"}
                className="flex-1"
                onClick={() => setMode("existing")}
              >
                Pessoa já cadastrada
              </Button>
            ) : null}
            <Button
              type="button"
              variant={mode === "new" ? "secondary" : "ghost"}
              className="flex-1"
              onClick={() => setMode("new")}
            >
              Nova pessoa
            </Button>
          </div>

          {mode === "existing" ? (
            <div className="space-y-1.5">
              <Label htmlFor="q-person">Pessoa</Label>
              <select
                id="q-person"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={personId}
                onChange={(e) => setPersonId(e.target.value)}
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-xl border border-border/70 p-4">
              <PersonFields
                draft={person}
                onChange={(patch) => setPerson((d) => ({ ...d, ...patch }))}
                notesLabel="Informações pessoais"
              />
            </div>
          )}

          <div className="space-y-4 rounded-xl border border-border/70 p-4">
            <p className="font-display text-sm font-bold">Primeira data importante</p>
            <div className="space-y-1.5">
              <Label htmlFor="q-title">Título *</Label>
              <Input
                id="q-title"
                value={dateDraft.title}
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
                  value={dateDraft.dateType}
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
                  value={dateDraft.eventDate}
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
                checked={dateDraft.repeatsYearly}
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
                value={dateDraft.reminderDays}
                onChange={(e) => set("reminderDays", Number(e.target.value))}
              />
            </div>
          </div>

          {error ? (
            <div role="alert" className="space-y-2">
              <p className="text-sm font-semibold text-destructive">{error}</p>
              {limitReached ? <Button asChild type="button" variant="secondary" size="sm"><Link to="/premium">Conhecer o Premium</Link></Button> : null}
            </div>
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
