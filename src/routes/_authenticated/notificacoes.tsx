import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { api } from "@/lib/api";
import { countdownLabel, dateTypeEmoji, daysUntil, formatDateLong, nextOccurrence } from "@/lib/dates";
import { AppShell, EmptyState } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/notificacoes")({
  component: Notificacoes,
});

function Notificacoes() {
  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });

  const reminders = (dates.data ?? [])
    .map((d) => {
      const occurrence = nextOccurrence(d.event_date, d.repeats_yearly);
      return { d, occurrence, days: daysUntil(occurrence) };
    })
    .filter((i) => i.days >= 0 && i.days <= i.d.reminder_days_before)
    .sort((a, b) => a.days - b.days);

  return (
    <AppShell title="Lembretes" subtitle="Avisos das datas que estão chegando">
      {dates.isLoading ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Nenhum lembrete ativo"
          description="Quando uma data se aproximar do prazo de aviso que você escolheu, ela aparece aqui."
          action={
            <Button asChild className="bg-brand-gradient text-white hover:opacity-90">
              <Link to="/datas">Ver minhas datas</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {reminders.map(({ d, occurrence, days }) => {
            const person = people.data?.find((p) => p.id === d.person_id);
            return (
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
                          {person ? `${person.name} · ` : ""}
                          {formatDateLong(occurrence)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                        {countdownLabel(days)}
                      </span>
                      <Button asChild size="sm" className="bg-brand-gradient text-white hover:opacity-90">
                        <Link to="/mensagens" search={person ? { pessoa: person.id } : {}}>
                          Criar mensagem
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
