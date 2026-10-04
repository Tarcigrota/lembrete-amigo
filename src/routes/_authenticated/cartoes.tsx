import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Pencil, Plus, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, type CardRow } from "@/lib/api";
import { deleteCardPhotoFiles } from "@/lib/card-photos";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, EmptyState } from "@/components/AppShell";
import { CardPreview } from "@/components/CardPreview";
import { CardDialog } from "@/components/CardDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/cartoes")({
  component: Cartoes,
  head: () => ({ meta: [
    { title: "Cartões | Lembre-me" },
    { name: "description", content: "Crie, salve e compartilhe cartões especiais." },
    { property: "og:title", content: "Cartões | Lembre-me" },
    { property: "og:description", content: "Crie, salve e compartilhe cartões especiais." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

function Cartoes() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CardRow | null>(null);
  const queryClient = useQueryClient();

  const people = useQuery({ queryKey: ["people"], queryFn: api.people });
  const cards = useQuery({ queryKey: ["cards"], queryFn: api.cards });
  const cardPhotos = useQuery({ queryKey: ["card-photos"], queryFn: api.cardPhotos });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      await deleteCardPhotoFiles(id);
      const { error } = await supabase.from("cards").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cards"] });
      toast.success("Cartão apagado.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function share(card: CardRow) {
    const url = `${window.location.origin}/cartao/${card.share_slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: card.title, url });
        return;
      } catch {
        /* usuário cancelou */
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link do cartão copiado!");
  }

  return (
    <AppShell
      title="Cartões"
      subtitle="Crie e compartilhe cartões bonitos"
      action={
        <Button
          className="bg-brand-gradient text-white hover:opacity-90"
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="mr-1.5 size-4" aria-hidden />
          Novo cartão
        </Button>
      }
    >
      {cards.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-56 rounded-3xl" />
          ))}
        </div>
      ) : (cards.data?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Mail}
          title="Nenhum cartão criado"
          description="Transforme uma mensagem em um cartão colorido e compartilhe por link."
          action={
            <Button
              className="bg-brand-gradient text-white hover:opacity-90"
              onClick={() => setOpen(true)}
            >
              Criar cartão
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(cards.data ?? []).map((card) => {
            const person = people.data?.find((p) => p.id === card.person_id);
            const photos = (cardPhotos.data ?? [])
              .filter((photo) => photo.card_id === card.id)
              .map((photo) => photo.url)
              .filter((url): url is string => Boolean(url));
            return (
              <li key={card.id} className="space-y-2">
                <CardPreview
                  title={card.title}
                  message={card.message}
                  theme={card.theme}
                  customColor={card.custom_color}
                  frameId={card.frame_id}
                  photos={photos}
                  photoLayout={card.photo_layout}
                  decorations={card.decorative_elements}
                  className="min-h-52"
                  messageClassName="line-clamp-5"
                  footer={person ? <p className="text-xs opacity-90">Para {person.name}</p> : null}
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => share(card)}>
                    <Share2 className="mr-1.5 size-4" aria-hidden />
                    Compartilhar
                  </Button>
                  <Button asChild size="sm" variant="ghost">
                    <Link to="/cartao/$slug" params={{ slug: card.share_slug }}>
                      Ver
                    </Link>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Editar ${card.title}`}
                    onClick={() => {
                      setEditing(card);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="size-4" aria-hidden />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Apagar ${card.title}`}
                    onClick={() => remove.mutate(card.id)}
                  >
                    <Trash2 className="size-4 text-destructive" aria-hidden />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CardDialog
        open={open}
        onOpenChange={setOpen}
        people={people.data ?? []}
        card={editing}
      />
    </AppShell>
  );
}
