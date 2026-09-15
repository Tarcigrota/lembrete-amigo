import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { CardRow, Person } from "@/lib/api";
import { CARD_THEMES, cardThemeClass } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CardDialog({
  open,
  onOpenChange,
  people,
  card,
  initialMessage,
  initialPersonId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: Person[];
  card?: CardRow | null;
  initialMessage?: string;
  initialPersonId?: string;
}) {
  const [personId, setPersonId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState("lilas");
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setPersonId(card?.person_id ?? initialPersonId ?? "");
    setTitle(card?.title ?? "Feliz aniversário!");
    setMessage(card?.message ?? initialMessage ?? "");
    setTheme(card?.theme ?? "lilas");
  }, [open, card, initialMessage, initialPersonId]);

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada.");
      const payload = {
        user_id: userId,
        person_id: personId || null,
        title: title.trim(),
        message: message.trim(),
        theme,
      };
      if (card?.id) {
        const { error } = await supabase.from("cards").update(payload).eq("id", card.id);
        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase.from("cards").insert(payload);
        if (error) throw new Error(error.message);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success(card ? "Cartão atualizado!" : "Cartão criado!");
      onOpenChange(false);
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{card ? "Editar cartão" : "Novo cartão"}</DialogTitle>
          <DialogDescription>Monte um cartão bonito e compartilhe por link.</DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return setError("Dê um título ao cartão.");
            if (!message.trim()) return setError("Escreva a mensagem do cartão.");
            save.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="c-person">Para quem</Label>
            <select
              id="c-person"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={personId}
              onChange={(e) => setPersonId(e.target.value)}
            >
              <option value="">Sem pessoa específica</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="c-title">Título *</Label>
            <Input id="c-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="c-message">Mensagem *</Label>
            <Textarea
              id="c-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Tema visual</legend>
            <div className="flex flex-wrap gap-2 rounded-xl border border-border/70 bg-muted/35 p-2">
              {CARD_THEMES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={theme === t.value}
                  onClick={() => setTheme(t.value)}
                  className={cn(
                    "size-11 rounded-xl ring-offset-2 transition",
                    t.className,
                    theme === t.value && "ring-2 ring-primary",
                  )}
                  title={t.label}
                >
                  <span className="sr-only">{t.label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div
            className={cn(
              "rounded-2xl p-6 text-center text-white shadow-lg shadow-primary/15",
              cardThemeClass(theme),
            )}
          >
            <p className="font-display text-xl font-semibold">{title || "Título do cartão"}</p>
            <p className="mt-2 text-sm whitespace-pre-line">
              {message || "Sua mensagem aparece aqui."}
            </p>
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
              {save.isPending ? "Salvando..." : "Salvar cartão"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
