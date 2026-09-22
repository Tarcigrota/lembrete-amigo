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
  head: () => ({
    meta: [
      { title: "Painel — Lembre-me" },
      {
        name: "description",
        content: "Acompanhe suas próximas datas, lembretes e momentos importantes no Lembre-me.",
      },
      { property: "og:title", content: "Painel — Lembre-me" },
      {
        property: "og:description",
        content: "Acompanhe suas próximas datas, lembretes e momentos importantes no Lembre-me.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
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
      title="Que bom ter você aqui"
      subtitle="Seus próximos momentos especiais, reunidos com carinho."
      action={
        <Button
          size="lg"
          className="h-11 rounded-xl bg-brand-gradient px-5 text-primary-foreground shadow-lg shadow-primary/15 hover:opacity-90"
          onClick={() => setQuickOpen(true)}
        >
          <Plus className="mr-1 size-4" aria-hidden />
          Lembre-me de uma data
        </Button>
      }
    >
      <div className="space-y-10">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "Pessoas queridas",
              value: people.data?.length ?? 0,
              icon: Users,
              to: "/pessoas",
              accent: "bg-secondary text-primary",
            },
            {
              label: "Datas guardadas",
              value: dates.data?.length ?? 0,
              icon: CalendarDays,
              to: "/datas",
              accent: "bg-accent text-accent-foreground",
            },
            {
              label: "Mensagens criadas",
              value: messages.data?.length ?? 0,
              icon: Sparkles,
              to: "/mensagens",
              accent: "bg-brand-lilac/25 text-brand-violet",
            },
          ].map((stat) => (
            <Link key={stat.label} to={stat.to} className="group">
              <Card className="h-full border-border/45 bg-card/65 shadow-sm transition-all group-hover:-translate-y-0.5 group-hover:bg-card group-hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-4 sm:p-5">
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.accent}`}>
                    <stat.icon className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-2xl font-semibold tabular-nums text-heading">{stat.value}</p>
                    <p className="truncate text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {alerts.length > 0 ? (
          <section aria-labelledby="lembretes">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Bell className="size-4.5" aria-hidden />
              </span>
              <div>
                <h2 id="lembretes" className="font-display text-xl font-semibold">Lembretes ativos</h2>
                <p className="text-sm text-muted-foreground">Momentos que já estão chegando</p>
              </div>
            </div>
            <ul className="overflow-hidden rounded-2xl bg-accent/45 shadow-sm ring-1 ring-accent/55 divide-y divide-accent-foreground/10">
              {alerts.map(({ date, occurrence, days }) => (
                <li key={date.id}>
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 text-accent-foreground sm:px-5">
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold sm:text-lg">
                        {dateTypeEmoji(date.date_type)} {date.title}
                      </p>
                      <p className="mt-0.5 text-sm opacity-75">{formatDateLong(occurrence)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-card/70 px-3 py-1 text-xs font-semibold">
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
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-xs font-semibold tracking-widest text-primary uppercase">No seu horizonte</p>
              <h2 id="proximas" className="font-display text-2xl font-semibold">Próximas datas</h2>
            </div>
            <Button asChild variant="ghost" size="sm" className="text-primary">
              <Link to="/datas">Ver todas</Link>
            </Button>
          </div>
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
                <Button asChild className="bg-brand-gradient text-primary-foreground hover:opacity-90">
                  <Link to="/datas">Adicionar primeira data</Link>
                </Button>
              }
            />
          ) : (
            <ul className="overflow-hidden rounded-2xl bg-card/65 shadow-sm ring-1 ring-border/45 divide-y divide-border/60">
              {upcoming.slice(0, 8).map(({ date, occurrence, days }) => {
                const person = people.data?.find((p) => p.id === date.person_id);
                return (
                  <li key={date.id}>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-secondary/25 sm:px-5">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary/75 text-xl">
                          {dateTypeEmoji(date.date_type)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-semibold text-heading">{date.title}</p>
                          <p className="mt-0.5 truncate text-sm text-muted-foreground">
                            {person ? <span className="font-medium text-foreground">{person.name} · </span> : null}
                            {formatDateLong(occurrence)}
                          </p>
                        </div>
                      </div>
                      <span className="ml-14 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground sm:ml-0">
                        {countdownLabel(days)}
                      </span>
                    </div>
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
