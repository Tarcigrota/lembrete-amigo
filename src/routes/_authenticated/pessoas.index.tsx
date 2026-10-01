import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { api, type Person } from "@/lib/api";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, EmptyState } from "@/components/AppShell";
import { PersonDialog } from "@/components/PersonDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PersonAvatar } from "@/components/PersonAvatar";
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

export const Route = createFileRoute("/_authenticated/pessoas/")({
  component: Pessoas,
  head: () => ({ meta: [
    { title: "Pessoas | Lembre-me" },
    { name: "description", content: "Organize os perfis das pessoas importantes para você." },
    { property: "og:title", content: "Pessoas | Lembre-me" },
    { property: "og:description", content: "Organize os perfis das pessoas importantes para você." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function Pessoas() {
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const [removing, setRemoving] = useState<Person | null>(null);
  const queryClient = useQueryClient();

  const people = useQuery({ queryKey: ["people"], queryFn: api.people });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("people").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Pessoa removida.");
      setRemoving(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = (people.data ?? []).filter((p) =>
    `${p.name} ${p.nickname ?? ""} ${p.relationship ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <AppShell
      title="Pessoas"
      subtitle="Quem você não quer esquecer"
      action={
        <Button
          className="bg-brand-gradient text-white hover:opacity-90"
          onClick={() => {
            setEditing(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="mr-1.5 size-4" aria-hidden />
          Nova pessoa
        </Button>
      }
    >
      <div className="space-y-6">
        {(people.data?.length ?? 0) > 0 ? (
          <div className="relative max-w-sm">
            <Search
              className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
              aria-hidden
            />
            <Input
              className="pl-9"
              placeholder="Buscar pessoa..."
              aria-label="Buscar pessoa"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        ) : null}

        {people.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
        ) : (people.data?.length ?? 0) === 0 ? (
          <EmptyState
            icon={Users}
            title="Nenhuma pessoa cadastrada"
            description="Comece adicionando alguém especial com gostos, hobbies e o tom de mensagem preferido."
            action={
              <Button
                className="bg-brand-gradient text-white hover:opacity-90"
                onClick={() => setDialogOpen(true)}
              >
                Adicionar pessoa
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma pessoa encontrada com esse nome.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((person) => (
              <li key={person.id}>
                <Card className="h-full border-border/80 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md">
                  <CardContent className="flex h-full flex-col gap-4 p-5">
                    <div className="flex items-center gap-3">
                      <PersonAvatar name={person.name} photoUrl={person.photo_url} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{person.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {person.relationship ?? "Sem relação definida"}
                        </p>
                      </div>
                    </div>
                    {person.likes ? (
                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        Gosta de {person.likes}
                      </p>
                    ) : null}
                    <div className="mt-auto flex items-center gap-2">
                      <Button asChild size="sm" variant="secondary" className="flex-1">
                        <Link to="/pessoas/$id" params={{ id: person.id }}>
                          Ver perfil
                        </Link>
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Editar ${person.name}`}
                        onClick={() => {
                          setEditing(person);
                          setDialogOpen(true);
                        }}
                      >
                        <Pencil className="size-4" aria-hidden />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Remover ${person.name}`}
                        onClick={() => setRemoving(person)}
                      >
                        <Trash2 className="size-4 text-destructive" aria-hidden />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      <PersonDialog open={dialogOpen} onOpenChange={setDialogOpen} person={editing} />

      <AlertDialog open={!!removing} onOpenChange={(v) => !v && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              As datas ligadas a essa pessoa também serão apagadas. Não é possível desfazer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => removing && remove.mutate(removing.id)}
              disabled={remove.isPending}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
