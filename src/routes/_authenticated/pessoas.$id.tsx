import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Pencil, Plus, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authenticated/pessoas/$id")({
  component: PersonDetail,
});

function PersonDetail() {
  const { id } = Route.useParams();
  const [editOpen, setEditOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  const person = useQuery({ queryKey: ["person", id], queryFn: () => api.person(id) });
  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });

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
        <div className="flex gap-2">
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
            <Avatar className="size-20">
              {p.photo_url ? <AvatarImage src={p.photo_url} alt={p.name} /> : null}
              <AvatarFallback className="bg-secondary text-2xl text-primary">
                {p.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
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
    </AppShell>
  );
}
