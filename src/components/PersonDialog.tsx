import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Person } from "@/lib/api";
import {
  PersonFields,
  emptyPersonDraft,
  personDraftFrom,
  personPayload,
  type PersonDraft,
} from "@/components/PersonFields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function PersonDialog({
  open,
  onOpenChange,
  person,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  person?: Person | null;
  onSaved?: (person: Person) => void;
}) {
  const [draft, setDraft] = useState<PersonDraft>(emptyPersonDraft);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (open) {
      setDraft(personDraftFrom(person));
      setError(null);
    }
  }, [open, person]);

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada. Entre novamente.");
      const payload = personPayload(draft, userId);
      if (person?.id) {
        const { data, error } = await supabase
          .from("people")
          .update(payload)
          .eq("id", person.id)
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        return data as Person;
      } else {
        const { data, error } = await supabase.from("people").insert(payload).select("*").single();
        if (error) throw new Error(error.message);
        return data as Person;
      }
    },
    onSuccess: (savedPerson) => {
      queryClient.invalidateQueries();
      toast.success(person ? "Pessoa atualizada!" : "Pessoa adicionada!");
      onSaved?.(savedPerson);
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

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
          <PersonFields draft={draft} onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} />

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
