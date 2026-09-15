import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Loader2, Save, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { generateMessage } from "@/lib/ai.functions";
import { supabase } from "@/integrations/supabase/client";
import type { ImportantDate, Person } from "@/lib/api";
import { TONES, dateTypeLabel } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function MessageStudio({
  people,
  dates,
  initialPersonId,
}: {
  people: Person[];
  dates: ImportantDate[];
  initialPersonId?: string;
}) {
  const generate = useServerFn(generateMessage);
  const queryClient = useQueryClient();
  const [personId, setPersonId] = useState(initialPersonId ?? people[0]?.id ?? "");
  const [dateId, setDateId] = useState("");
  const [occasion, setOccasion] = useState("");
  const [tone, setTone] = useState<string>("carinhoso");
  const [length, setLength] = useState<"curta" | "media" | "longa">("media");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const person = people.find((p) => p.id === personId);
  const personDates = dates.filter((d) => d.person_id === personId);

  const run = useMutation({
    mutationFn: async () => {
      const selectedDate = dates.find((d) => d.id === dateId);
      const finalOccasion =
        occasion.trim() ||
        (selectedDate ? `${dateTypeLabel(selectedDate.date_type)} — ${selectedDate.title}` : "");
      if (!person) throw new Error("Escolha uma pessoa.");
      if (!finalOccasion) throw new Error("Descreva a ocasião ou escolha uma data.");
      const details = [
        person.likes && `gosta de ${person.likes}`,
        person.hobbies && `hobbies: ${person.hobbies}`,
        person.favorite_colors && `cores favoritas: ${person.favorite_colors}`,
        person.notes,
        selectedDate?.notes,
      ]
        .filter(Boolean)
        .join("; ");
      return generate({
        data: {
          personName: person.nickname || person.name,
          relationship: person.relationship,
          pronouns: person.pronouns,
          occasion: finalOccasion,
          tone,
          details,
          length,
        },
      });
    },
    onMutate: () => setError(null),
    onSuccess: (result) => {
      setContent(result.content);
      if (result.fallback) toast.info("Geramos uma sugestão base. Ajuste como quiser!");
    },
    onError: (e: Error) => setError(e.message),
  });

  const save = useMutation({
    mutationFn: async () => {
      const { data: session } = await supabase.auth.getUser();
      const userId = session.user?.id;
      if (!userId) throw new Error("Sessão expirada.");
      const selectedDate = dates.find((d) => d.id === dateId);
      const { error } = await supabase.from("messages").insert({
        user_id: userId,
        person_id: personId || null,
        date_id: dateId || null,
        occasion:
          occasion.trim() ||
          (selectedDate ? `${dateTypeLabel(selectedDate.date_type)} — ${selectedDate.title}` : null),
        tone,
        content,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Mensagem salva no histórico!");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Mensagem copiada!");
    } catch {
      toast.error("Não conseguimos copiar. Selecione o texto manualmente.");
    }
  }

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader className="border-b border-border/60 pb-5">
        <CardTitle className="flex items-center gap-2 font-display text-xl font-bold">
          <Sparkles className="size-5 text-primary" aria-hidden />
          Criar mensagem personalizada
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="m-person">Para quem</Label>
            <select
              id="m-person"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={personId}
              onChange={(e) => {
                setPersonId(e.target.value);
                setDateId("");
              }}
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-date">Data relacionada</Label>
            <select
              id="m-date"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={dateId}
              onChange={(e) => setDateId(e.target.value)}
            >
              <option value="">Nenhuma</option>
              {personDates.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="m-occasion">Ocasião</Label>
          <Input
            id="m-occasion"
            value={occasion}
            placeholder="Ex.: aniversário de 30 anos"
            onChange={(e) => setOccasion(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="m-tone">Tom</Label>
            <select
              id="m-tone"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-length">Tamanho</Label>
            <select
              id="m-length"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={length}
              onChange={(e) => setLength(e.target.value as "curta" | "media" | "longa")}
            >
              <option value="curta">Curta</option>
              <option value="media">Média</option>
              <option value="longa">Longa</option>
            </select>
          </div>
        </div>

        <Button
          onClick={() => run.mutate()}
          disabled={run.isPending}
          className="w-full bg-brand-gradient text-white shadow-md shadow-primary/15 hover:opacity-90"
        >
          {run.isPending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
              Criando com carinho...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 size-4" aria-hidden />
              Gerar mensagem
            </>
          )}
        </Button>

        {error ? (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        ) : null}

        {run.isPending ? (
          <div className="space-y-2" aria-live="polite">
            <div className="h-4 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            <div className="h-4 w-4/6 animate-pulse rounded bg-muted" />
          </div>
        ) : null}

        {content ? (
          <div className="space-y-3 rounded-xl border border-primary/15 bg-secondary/45 p-4">
            <Label htmlFor="m-content">Sua mensagem (pode editar)</Label>
            <Textarea
              id="m-content"
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={copy}>
                <Copy className="mr-2 size-4" aria-hidden />
                Copiar
              </Button>
              <Button onClick={() => save.mutate()} disabled={save.isPending}>
                <Save className="mr-2 size-4" aria-hidden />
                {save.isPending ? "Salvando..." : "Salvar no histórico"}
              </Button>
              <Button variant="ghost" onClick={() => run.mutate()} disabled={run.isPending}>
                Gerar outra
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
