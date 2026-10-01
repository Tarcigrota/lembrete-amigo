import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, Mail, Sparkles, User } from "lucide-react";
import { api } from "@/lib/api";
import { countdownLabel, dateTypeEmoji, daysUntil, formatDateLong, nextOccurrence } from "@/lib/dates";
import { AppShell, EmptyState } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/notificacoes")({
  component: Notificacoes,
  head: () => ({ meta: [
    { title: "Lembretes | Lembre-me" },
    { name: "description", content: "Veja avisos das datas importantes que estão chegando." },
    { property: "og:title", content: "Lembretes | Lembre-me" },
    { property: "og:description", content: "Veja avisos das datas importantes que estão chegando." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function Notificacoes() {
  const queryClient = useQueryClient();
  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });
  const notifications = useQuery({ queryKey: ["notifications"], queryFn: api.notifications });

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

  const markRead = useMutation({
    mutationFn: (id: string) => api.markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAll = useMutation({
    mutationFn: api.markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const rows = notifications.data ?? [];
  const unread = rows.filter((n) => !n.is_read).length;

  return (
    <AppShell
      title="Lembretes"
      subtitle="Avisos das datas que estão chegando"
      action={
        unread > 0 ? (
          <Button variant="secondary" size="sm" onClick={() => markAll.mutate()} disabled={markAll.isPending}>
            <Check className="mr-1.5 size-4" aria-hidden />
            Marcar todos como lidos
          </Button>
        ) : undefined
      }
    >
      {unread > 0 ? (
        <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
          <Bell className="size-3.5" aria-hidden />
          {unread} {unread === 1 ? "lembrete não lido" : "lembretes não lidos"}
        </p>
      ) : null}

      {notifications.isLoading ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : rows.length === 0 ? (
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
          {rows.map((n) => {
            const person = people.data?.find((p) => p.id === n.person_id);
            const date = dates.data?.find((d) => d.id === n.date_id);
            const occurrence = date ? nextOccurrence(date.event_date, date.repeats_yearly) : null;
            const days = occurrence ? daysUntil(occurrence) : null;
            return (
              <li key={n.id}>
                <Card
                  className={cn(
                    "border-border/80 shadow-sm",
                    !n.is_read && "border-primary/25 bg-secondary/35",
                  )}
                >
                  <CardContent className="space-y-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span aria-hidden className="text-2xl">
                          {dateTypeEmoji(date?.date_type)}
                        </span>
                        <div>
                          <p className="font-semibold">{n.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {person ? `${person.name} · ` : ""}
                            {occurrence ? formatDateLong(occurrence) : (n.description ?? "")}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {days !== null ? (
                          <span className="rounded-lg bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                            {countdownLabel(days)}
                          </span>
                        ) : null}
                        {!n.is_read ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => markRead.mutate(n.id)}
                            aria-label="Marcar como lido"
                          >
                            <Check className="size-4" aria-hidden />
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm" className="bg-brand-gradient text-white hover:opacity-90">
                        <Link to="/mensagens" search={person ? { pessoa: person.id } : {}}>
                          <Sparkles className="mr-1.5 size-4" aria-hidden />
                          Criar mensagem
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="secondary">
                        <Link to="/cartoes">
                          <Mail className="mr-1.5 size-4" aria-hidden />
                          Criar cartão
                        </Link>
                      </Button>
                      {person ? (
                        <Button asChild size="sm" variant="outline">
                          <Link to="/pessoas/$id" params={{ id: person.id }}>
                            <User className="mr-1.5 size-4" aria-hidden />
                            Ver pessoa
                          </Link>
                        </Button>
                      ) : null}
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
