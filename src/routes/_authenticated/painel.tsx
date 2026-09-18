import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarDays, Plus, Sparkles, Users } from "lucide-react";
import { QuickReminderDialog } from "@/components/QuickReminderDialog";
import { api } from "@/lib/api";
import {
  countdownLabel,
  dateTypeEmoji,
  daysUntil,
  formatDateLong,
  nextOccurrence,
} from "@/lib/dates";
import { AppShell, EmptyState } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/painel")({
  component: Painel,
});

function Painel() {
  const [quickOpen, setQuickOpen] = useState(false);
  const queryClient = useQueryClient();
  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });
  const messages = useQuery({ queryKey: ["messages"], queryFn: api.messages });

  const sync = useMutation({
    mutationFn: api.syncNotifications,
    onSuccess: (count) => {
      if (count > 0) queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  useEffect(() => {
    sync.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loading = people.isLoading || dates.isLoading;

  const upcoming = (dates.data ?? [])
    .map((d) => {
      const occurrence = nextOccurrence(d.event_date, d.repeats_yearly);
      return { date: d, occurrence, days: daysUntil(occurrence) };
    })
    .filter((item) => item.days >= 0)
    .sort((a, b) => a.days - b.days);

  const alerts = upcoming.filter((i) => i.days <= i.date.reminder_days_before);

  return (
    <AppShell
      title="Seu painel"
      subtitle="As próximas datas e lembretes de quem importa para você"
      action={
        <Button
          className="bg-brand-gradient text-white hover:opacity-90"
          onClick={() => setQuickOpen(true)}
        >
          <Plus className="mr-1.5 size-4" aria-hidden />
          Lembre-me de uma data
        </Button>
      }
    >
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Pessoas", value: people.data?.length ?? 0, icon: Users, to: "/pessoas" },
            { label: "Datas salvas", value: dates.data?.length ?? 0, icon: CalendarDays, to: "/datas" },
            {
              label: "Mensagens criadas",
              value: messages.data?.length ?? 0,
              icon: Sparkles,
              to: "/mensagens",
            },
          ].map((stat) => (
            <Link key={stat.label} to={stat.to} className="group">
              <Card className="h-full border-border/80 transition-all group-hover:-translate-y-0.5 group-hover:border-primary/20 group-hover:shadow-lg">
                <CardContent className="flex items-center gap-4 p-5">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                    <stat.icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-display text-2xl font-bold tabular-nums">{stat.value}</p>
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {alerts.length > 0 ? (
          <section aria-labelledby="lembretes">
            <h2 id="lembretes" className="mb-3 flex items-center gap-2 font-display text-xl">
              <Bell className="size-5 text-brand-peach" aria-hidden />
              Lembretes ativos
            </h2>
            <ul className="space-y-3">
              {alerts.map(({ date, occurrence, days }) => (
                <li key={date.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/65 px-5 py-4 text-accent-foreground shadow-sm">
                    <div>
                      <p className="font-display text-lg font-bold">
                        {dateTypeEmoji(date.date_type)} {date.title}
                      </p>
                      <p className="text-xs opacity-80">{formatDateLong(occurrence)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-card/75 px-3 py-1 text-xs font-bold">
                        {countdownLabel(days)}
                      </span>
                      <Button asChild size="sm" variant="secondary">
                        <Link to="/mensagens">Criar mensagem</Link>
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="proximas">
          <h2 id="proximas" className="mb-3 font-display text-xl font-bold">
            Próximas datas
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </div>
          ) : upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Nenhuma data cadastrada ainda"
              description="Adicione as pessoas queridas e as datas que você não quer esquecer."
              action={
                <Button asChild className="bg-brand-gradient text-white hover:opacity-90">
                  <Link to="/datas">Adicionar primeira data</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {upcoming.slice(0, 8).map(({ date, occurrence, days }) => {
                const person = people.data?.find((p) => p.id === date.person_id);
                return (
                  <li key={date.id}>
                    <Card className="border-border/80 shadow-sm">
                      <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div className="flex items-center gap-3">
                          <span aria-hidden className="text-2xl">
                            {dateTypeEmoji(date.date_type)}
                          </span>
                          <div>
                            <p className="font-semibold">{date.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {person ? `${person.name} · ` : ""}
                              {formatDateLong(occurrence)}
                            </p>
                          </div>
                        </div>
                          <span className="rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                          {countdownLabel(days)}
                        </span>
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <QuickReminderDialog
        open={quickOpen}
        onOpenChange={setQuickOpen}
        people={people.data ?? []}
      />
    </AppShell>
  );
}
