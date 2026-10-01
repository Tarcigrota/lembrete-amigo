import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Heart, Mail, Sparkles, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { api, type Message } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, EmptyState } from "@/components/AppShell";
import { MessageStudio } from "@/components/MessageStudio";
import { CardDialog } from "@/components/CardDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Search = { pessoa?: string };

export const Route = createFileRoute("/_authenticated/mensagens")({
  validateSearch: (search: Record<string, unknown>): Search =>
    typeof search['pessoa'] === "string" ? { pessoa: search['pessoa'] } : {},
  component: Mensagens,
  head: () => ({ meta: [
    { title: "Mensagens | Lembre-me" },
    { name: "description", content: "Crie e guarde mensagens personalizadas para pessoas especiais." },
    { property: "og:title", content: "Mensagens | Lembre-me" },
    { property: "og:description", content: "Crie e guarde mensagens personalizadas para pessoas especiais." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function Mensagens() {
  const { pessoa } = Route.useSearch();
  const queryClient = useQueryClient();
  const [cardOpen, setCardOpen] = useState(false);
  const [cardSource, setCardSource] = useState<Message | null>(null);

  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });
  const messages = useQuery({ queryKey: ["messages"], queryFn: api.messages });

  const visibleMessages = (messages.data ?? []).filter((m) =>
    pessoa ? m.person_id === pessoa : true,
  );

  const toggleFavorite = useMutation({
    mutationFn: async (m: Message) => {
      const { error } = await supabase
        .from("messages")
        .update({ is_favorite: !m.is_favorite })
        .eq("id", m.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["messages"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("messages").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      toast.success("Mensagem apagada.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    toast.success("Mensagem copiada!");
  }

  if (people.isLoading) {
    return (
      <AppShell title="Mensagens">
        <Skeleton className="h-64 rounded-3xl" />
      </AppShell>
    );
  }

  if ((people.data?.length ?? 0) === 0) {
    return (
      <AppShell title="Mensagens" subtitle="Textos personalizados para cada pessoa">
        <EmptyState
          icon={Users}
          title="Cadastre alguém primeiro"
          description="As mensagens usam os gostos e o tom preferido de cada pessoa. Comece adicionando uma."
          action={
            <Button asChild className="bg-brand-gradient text-white hover:opacity-90">
              <Link to="/pessoas">Adicionar pessoa</Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  return (
    <AppShell title="Mensagens" subtitle="Crie textos personalizados em segundos">
      <div className="space-y-10">
        <MessageStudio
          people={people.data ?? []}
          dates={dates.data ?? []}
          {...(pessoa ? { initialPersonId: pessoa } : {})}
        />

        <section aria-labelledby="historico">
          <h2 id="historico" className="mb-3 flex items-center gap-2 font-display text-xl font-bold">
            <Sparkles className="size-5 text-primary" aria-hidden />
            Histórico
          </h2>
          {messages.isLoading ? (
            <Skeleton className="h-24 rounded-2xl" />
          ) : visibleMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhuma mensagem salva ainda. Gere uma acima e clique em salvar.
            </p>
          ) : (
            <ul className="space-y-3">
              {visibleMessages.map((m) => {
                const person = people.data?.find((p) => p.id === m.person_id);
                return (
                  <li key={m.id} id={`mensagem-${m.id}`}>
                    <Card className="border-border/80 shadow-sm">
                      <CardContent className="space-y-3 p-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-bold text-foreground">
                            {person?.name ?? "Sem pessoa"}
                          </span>
                          {m.occasion ? <span>· {m.occasion}</span> : null}
                          {m.tone ? <span>· tom {m.tone}</span> : null}
                        </div>
                        <p className="text-sm whitespace-pre-line">{m.content}</p>
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" variant="secondary" onClick={() => copy(m.content)}>
                            <Copy className="mr-1.5 size-4" aria-hidden />
                            Copiar
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setCardSource(m);
                              setCardOpen(true);
                            }}
                          >
                            <Mail className="mr-1.5 size-4" aria-hidden />
                            Criar cartão
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={m.is_favorite ? "Remover dos favoritos" : "Favoritar"}
                            onClick={() => toggleFavorite.mutate(m)}
                          >
                            <Heart
                              className={cn("size-4", m.is_favorite && "fill-current text-primary")}
                              aria-hidden
                            />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label="Apagar mensagem"
                            onClick={() => remove.mutate(m.id)}
                          >
                            <Trash2 className="size-4 text-destructive" aria-hidden />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <CardDialog
        open={cardOpen}
        onOpenChange={setCardOpen}
        people={people.data ?? []}
        showCreatedPreview
        onReturnToSource={() => {
          const targetId = cardSource ? `mensagem-${cardSource.id}` : "historico";
          document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
        {...(cardSource
          ? {
              initialMessage: cardSource.content,
              ...(cardSource.person_id ? { initialPersonId: cardSource.person_id } : {}),
            }
          : {})}
      />
    </AppShell>
  );
}
