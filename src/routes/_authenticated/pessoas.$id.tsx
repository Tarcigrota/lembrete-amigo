import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, MapPin, Pencil, Plus, Sparkles, Images } from "lucide-react";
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
import { MemoryDetailDialog } from "@/components/MemoryDetailDialog";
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
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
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
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 id="memorias-pessoa" className="font-display text-2xl">Memórias</h3>
              <p className="mt-1 text-sm text-muted-foreground">Momentos que vale a pena guardar.</p>
            </div>
            <Button className="w-full sm:w-auto" onClick={() => { setEditingMemory(null); setMemoryOpen(true); }}>
              <Plus className="size-4" aria-hidden />Nova memória
            </Button>
          </div>
          {memories.isLoading ? (
            <div className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-72 rounded-2xl" /><Skeleton className="h-72 rounded-2xl" /><Skeleton className="hidden h-72 rounded-2xl lg:block" /></div>
          ) : personMemories.length === 0 ? (
            <EmptyState
              icon={Images}
              title={`Você ainda não guardou nenhuma memória com ${p.nickname || p.name}.`}
              description="Que tal registrar um momento especial?"
              action={<Button onClick={() => { setEditingMemory(null); setMemoryOpen(true); }}><Plus className="size-4" aria-hidden />Criar primeira memória</Button>}
            />
          ) : (
            <ul className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 lg:grid-cols-3">
              {personMemories.map((memory) => (
                <li key={memory.id} className="min-w-0">
                  <Button
                    type="button"
                    variant="ghost"
                    className="group h-full w-full min-w-0 justify-start overflow-hidden rounded-2xl border border-border/70 bg-card p-0 text-left shadow-sm transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary"
                    aria-label={`Abrir memória ${memory.title}`}
                    onClick={() => setSelectedMemory(memory)}
                  >
                    <span className="flex h-full w-full min-w-0 flex-col">
                      <span className="aspect-[4/3] w-full shrink-0 overflow-hidden"><MemoryPhoto photo={memory.photo} alt={`Foto de ${memory.title}`} className="transition-transform duration-300 group-hover:scale-[1.02]" /></span>
                      <span className="flex min-h-40 min-w-0 flex-1 flex-col p-4">
                        <span className="line-clamp-2 whitespace-normal break-words font-display text-lg font-semibold leading-snug text-heading">{memory.title}</span>
                        <span className="mt-1 whitespace-normal text-xs font-normal text-muted-foreground">{new Date(`${memory.date}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}</span>
                        {memory.location ? <span className="mt-3 flex min-w-0 items-center gap-1.5 whitespace-normal text-sm font-normal text-muted-foreground"><MapPin className="size-4 shrink-0" aria-hidden /><span className="truncate">{memory.location}</span></span> : null}
                        {memory.caption ? <span className="mt-3 line-clamp-2 whitespace-pre-wrap break-words text-sm font-normal leading-relaxed text-foreground">{memory.caption}</span> : null}
                      </span>
                    </span>
                  </Button>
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
      <MemoryDetailDialog
        memory={selectedMemory}
        personName={p.nickname || p.name}
        onOpenChange={(nextOpen) => !nextOpen && setSelectedMemory(null)}
        onEdit={(memory) => { setSelectedMemory(null); setEditingMemory(memory); setMemoryOpen(true); }}
        onDelete={(memory) => { setSelectedMemory(null); setRemovingMemory(memory); }}
      />
      <AlertDialog open={Boolean(removingMemory)} onOpenChange={(nextOpen) => !nextOpen && setRemovingMemory(null)}>
        <AlertDialogContent className="w-[calc(100%-1.5rem)] rounded-2xl">
          <AlertDialogHeader><AlertDialogTitle>Excluir esta memória?</AlertDialogTitle><AlertDialogDescription>A foto e o registro serão removidos. Esta ação não pode ser desfeita.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => removingMemory && removeMemory.mutate(removingMemory)} disabled={removeMemory.isPending}>Excluir memória</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
