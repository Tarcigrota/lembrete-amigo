import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, type ImportantDate } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import {
  countdownLabel,
  dateTypeEmoji,
  dateTypeLabel,
  daysUntil,
  formatDateLong,
  nextOccurrence,
  parseISODate,
} from "@/lib/dates";
import { AppShell, EmptyState } from "@/components/AppShell";
import { DateDialog } from "@/components/DateDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/datas")({
  component: Datas,
  head: () => ({ meta: [
    { title: "Datas importantes | Lembre-me" },
    { name: "description", content: "Guarde aniversários e outras datas especiais." },
    { property: "og:title", content: "Datas importantes | Lembre-me" },
    { property: "og:description", content: "Guarde aniversários e outras datas especiais." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

function Datas() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ImportantDate | null>(null);
  const [month, setMonth] = useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const queryClient = useQueryClient();

  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const dates = useQuery({ queryKey: ["dates"], queryFn: api.dates });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("important_dates").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Data removida.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const list = (dates.data ?? [])
    .map((d) => ({ d, occurrence: nextOccurrence(d.event_date, d.repeats_yearly) }))
    .sort((a, b) => a.occurrence.getTime() - b.occurrence.getTime());

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function datesOnDay(day: number) {
    return (dates.data ?? []).filter((d) => {
      const base = parseISODate(d.event_date);
      if (d.repeats_yearly) {
        return base.getMonth() === month.getMonth() && base.getDate() === day;
      }
      return (
        base.getFullYear() === month.getFullYear() &&
        base.getMonth() === month.getMonth() &&
        base.getDate() === day
      );
    });
  }

  return (
    <AppShell
      title="Datas importantes"
      subtitle="Veja tudo em calendário ou em lista"
      action={
        <Button
          className="bg-brand-gradient text-white hover:opacity-90"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-1.5 size-4" aria-hidden />
          Nova data
        </Button>
      }
    >
      {dates.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : (dates.data?.length ?? 0) === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhuma data ainda"
          description="Cadastre aniversários, casamentos e datas especiais para receber lembretes com antecedência."
          action={
            <Button
              className="bg-brand-gradient text-white hover:opacity-90"
              onClick={() => setOpen(true)}
            >
              Adicionar data
            </Button>
          }
        />
      ) : (
        <Tabs defaultValue="lista">
          <TabsList>
            <TabsTrigger value="lista">Lista</TabsTrigger>
            <TabsTrigger value="calendario">Calendário</TabsTrigger>
          </TabsList>

          <TabsContent value="lista" className="mt-6">
            <ul className="space-y-3">
              {list.map(({ d, occurrence }) => {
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
                              {dateTypeLabel(d.date_type)}
                              {person ? ` · ${person.name}` : ""} · {formatDateLong(occurrence)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                            {countdownLabel(daysUntil(occurrence))}
                          </span>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Editar ${d.title}`}
                            onClick={() => {
                              setEditing(d);
                              setOpen(true);
                            }}
                          >
                            <Pencil className="size-4" aria-hidden />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Remover ${d.title}`}
                            onClick={() => remove.mutate(d.id)}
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
          </TabsContent>

          <TabsContent value="calendario" className="mt-6">
            <Card className="border-border/80 shadow-sm">
              <CardContent className="p-4 md:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Mês anterior"
                    onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                  </Button>
                  <p className="font-display text-lg font-semibold capitalize">
                    {month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
                  </p>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Próximo mês"
                    onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </Button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted-foreground">
                  {WEEKDAYS.map((w, i) => (
                    <span key={i}>{w}</span>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1">
                  {cells.map((day, i) => {
                    if (day === null) return <span key={`empty-${i}`} />;
                    const events = datesOnDay(day);
                    return (
                      <div
                        key={day}
                        className={cn(
                          "min-h-16 rounded-xl border border-border/60 p-1 text-left",
                          events.length > 0 && "border-primary/15 bg-secondary text-secondary-foreground",
                        )}
                      >
                        <span className="text-xs font-bold">{day}</span>
                        {events.map((e) => (
                          <p key={e.id} className="truncate text-[10px] leading-tight">
                            {dateTypeEmoji(e.date_type)} {e.title}
                          </p>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <DateDialog
        open={open}
        onOpenChange={setOpen}
        people={people.data ?? []}
        date={editing}
      />
    </AppShell>
  );
}
