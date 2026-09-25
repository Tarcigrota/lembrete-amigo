import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, MapPin, Pencil, Plus, Sparkles, Trash2, Images } from "lucide-react";
import { toast } from "sonner";
import { api, type Memory } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { deleteMemoryPhoto } from "@/lib/memory-photos";
import {
  countdownLabel,
  dateTypeEmoji,
  dateTypeLabel,
  daysUntil,
  formatDateLong,
  nextOccurrence,
} from "@/lib/dates";
import { AppShell, EmptyState } from "@/components/AppShell";
import { PersonDialog } from "@/components/PersonDialog";
import { DateDialog } from "@/components/DateDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PersonAvatar } from "@/components/PersonAvatar";
import { MemoryDialog } from "@/components/MemoryDialog";
import { MemoryPhoto } from "@/components/MemoryPhoto";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/_authenticated/pessoas/$id")({
  component: PersonDetail,
  head: () => ({
    meta: [
      { title: "Perfil e memórias | Lembre-me" },
      { name: "description", content: "Guarde datas, detalhes e memórias privadas de alguém importante." },
      { property: "og:title", content: "Perfil e memórias | Lembre-me" },
      { property: "og:description", content: "Guarde datas, detalhes e memórias privadas de alguém importante." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function PersonDetail() {
  const { id } = Route.useParams();
  const [editOpen, setEditOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [removingMemory, setRemovingMemory] = useState<Memory | null>(null);
  const queryClient = useQueryClient();

  const person = useQuery({ queryKey: ["person", id], queryFn: () => api.person(id) });
  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });
  const memories = useQuery({ queryKey: ["memories"], queryFn: api.memories });
  const personMemories = (memories.data ?? []).filter((memory) => memory.person_id === id);

  const removeMemory = useMutation({
    mutationFn: async (memory: Memory) => {
      const { error } = await supabase.from("memories").delete().eq("id", memory.id);
      if (error) throw new Error(error.message);
      if (memory.photo) await deleteMemoryPhoto(memory.photo);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories"] });
      setRemovingMemory(null);
      toast.success("Memória excluída.");
    },
    onError: (reason: Error) => toast.error(reason.message),
  });

  const personDates = (dates.data ?? [])
    .filter((d) => d.person_id === id)
    .map((d) => ({ d, occurrence: nextOccurrence(d.event_date, d.repeats_yearly) }))
    .sort((a, b) => a.occurrence.getTime() - b.occurrence.getTime());

  if (person.isLoading) {
    return (
      <AppShell title="Perfil">
        <Skeleton className="h-48 rounded-3xl" />
      </AppShell>
    );
  }

  if (!person.data) {
    return (
      <AppShell title="Pessoa não encontrada">
        <EmptyState
          title="Não encontramos essa pessoa"
          description="Ela pode ter sido removida."
          action={
            <Button asChild>
              <Link to="/pessoas">Voltar para Pessoas</Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  const p = person.data;
  const details = [
    { label: "Apelido", value: p.nickname },
    { label: "Relação", value: p.relationship },
    { label: "Telefone", value: p.phone },
    { label: "E-mail", value: p.email },
    { label: "Gosta de", value: p.likes },
    { label: "Cores favoritas", value: p.favorite_colors },
    { label: "Hobbies", value: p.hobbies },
    { label: "Tamanho de roupa", value: p.clothing_size },
    { label: "Tom preferido", value: p.preferred_tone },
    { label: "Observações", value: p.notes },
  ].filter((d) => d.value);

  return (
    <AppShell
      title={p.name}
      subtitle={p.relationship ?? ""}
      action={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil className="mr-1.5 size-4" aria-hidden />
            Editar
          </Button>
          <Button
            className="bg-brand-gradient text-white hover:opacity-90"
            onClick={() => setDateOpen(true)}
          >
            <Plus className="mr-1.5 size-4" aria-hidden />
            Nova data
          </Button>
          <Button variant="secondary" onClick={() => { setEditingMemory(null); setMemoryOpen(true); }}>
            <Images className="mr-1.5 size-4" aria-hidden />
            Nova memória
          </Button>
        </div>
      }
    >
      <div className="space-y-8">
        <Link
          to="/pessoas"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Todas as pessoas
        </Link>

        <Card>
          <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
            <PersonAvatar
              name={p.name}
              photoUrl={p.photo_url}
              className="size-20"
              fallbackClassName="text-2xl"
            />
            <div className="flex-1">
              <h2 className="font-display text-2xl font-semibold">{p.name}</h2>
              <p className="text-sm text-muted-foreground">
                {p.nickname ? `“${p.nickname}” · ` : ""}
                {p.relationship ?? "Sem relação definida"}
              </p>
              <Button asChild size="sm" className="mt-4 bg-brand-gradient text-white hover:opacity-90">
                <Link to="/mensagens" search={{ pessoa: p.id }}>
                  <Sparkles className="mr-1.5 size-4" aria-hidden />
                  Criar mensagem para {p.nickname || p.name}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {details.length > 0 ? (
          <section aria-labelledby="detalhes">
            <h3 id="detalhes" className="mb-3 font-display text-xl">
              Detalhes do perfil
            </h3>
            <dl className="grid gap-4 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label} className="rounded-2xl bg-card p-4 shadow-sm">
                  <dt className="text-xs font-bold text-muted-foreground uppercase">{d.label}</dt>
                  <dd className="mt-1 text-sm">{d.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        <section aria-labelledby="memorias-pessoa">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 id="memorias-pessoa" className="font-display text-xl">Memórias com esta pessoa</h3>
              <p className="text-sm text-muted-foreground">Momentos privados que ajudam a manter esse vínculo vivo.</p>
            </div>
            <Button variant="secondary" size="sm" onClick={() => { setEditingMemory(null); setMemoryOpen(true); }}>
              <Plus className="size-4" aria-hidden />Adicionar memória
            </Button>
          </div>
          {memories.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-72 rounded-2xl" /><Skeleton className="h-72 rounded-2xl" /></div>
          ) : personMemories.length === 0 ? (
            <EmptyState icon={Images} title="Nenhuma memória guardada" description={`Registre um momento vivido com ${p.nickname || p.name}.`} action={<Button onClick={() => setMemoryOpen(true)}>Guardar primeira memória</Button>} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {personMemories.map((memory) => (
                <li key={memory.id}>
                  <Card className="h-full overflow-hidden border-border/70 shadow-sm">
                    <div className="aspect-[16/9] overflow-hidden"><MemoryPhoto photo={memory.photo} alt={`Foto de ${memory.title}`} /></div>
                    <CardContent className="space-y-3 p-4">
                      <div>
                        <p className="font-display text-lg font-semibold text-heading">{memory.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{new Date(`${memory.date}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}{memory.event ? ` · ${memory.event}` : ""}</p>
                      </div>
                      {memory.location ? <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4 shrink-0" aria-hidden />{memory.location}</p> : null}
                      {memory.caption ? <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed">{memory.caption}</p> : null}
                      <div className="flex justify-end gap-1 pt-1">
                        <Button size="icon" variant="ghost" aria-label={`Editar ${memory.title}`} onClick={() => { setEditingMemory(memory); setMemoryOpen(true); }}><Pencil className="size-4" aria-hidden /></Button>
                        <Button size="icon" variant="ghost" aria-label={`Excluir ${memory.title}`} onClick={() => setRemovingMemory(memory)}><Trash2 className="size-4 text-destructive" aria-hidden /></Button>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="datas-pessoa">
          <h3 id="datas-pessoa" className="mb-3 font-display text-xl">
            Datas dessa pessoa
          </h3>
          {personDates.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Nenhuma data cadastrada"
              description={`Adicione o aniversário de ${p.nickname || p.name} para receber lembretes.`}
              action={
                <Button
                  className="bg-brand-gradient text-white hover:opacity-90"
                  onClick={() => setDateOpen(true)}
                >
                  Adicionar data
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {personDates.map(({ d, occurrence }) => (
                <li key={d.id}>
                    <Card className="border-border/80 shadow-sm">
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex items-center gap-3">
                        <span aria-hidden className="text-2xl">
                          {dateTypeEmoji(d.date_type)}
                        </span>
                        <div>
                          <p className="font-semibold">{d.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {dateTypeLabel(d.date_type)} · {formatDateLong(occurrence)}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                        {countdownLabel(daysUntil(occurrence))}
                      </span>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <PersonDialog open={editOpen} onOpenChange={setEditOpen} person={p} />
      <DateDialog
        open={dateOpen}
        onOpenChange={setDateOpen}
        people={people.data ?? []}
        date={null}
        defaultPersonId={p.id}
      />
      <MemoryDialog open={memoryOpen} onOpenChange={setMemoryOpen} people={people.data ?? []} memory={editingMemory} defaultPersonId={p.id} />
      <AlertDialog open={Boolean(removingMemory)} onOpenChange={(nextOpen) => !nextOpen && setRemovingMemory(null)}>
        <AlertDialogContent className="w-[calc(100%-1.5rem)] rounded-2xl">
          <AlertDialogHeader><AlertDialogTitle>Excluir esta memória?</AlertDialogTitle><AlertDialogDescription>A foto e o registro serão removidos. Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => removingMemory && removeMemory.mutate(removingMemory)} disabled={removeMemory.isPending}>Excluir memória</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
