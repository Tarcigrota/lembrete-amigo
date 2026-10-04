import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { getSharedCard } from "@/lib/cards.functions";
import { CardPreview } from "@/components/CardPreview";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/cartao/$slug")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Um cartão especial para você — Lembre-me" },
      { name: "description", content: "Alguém preparou um cartão carinhoso para você." },
      { property: "og:title", content: "Um cartão especial para você" },
      { property: "og:description", content: "Alguém preparou um cartão carinhoso para você." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SharedCard,
});

function SharedCard() {
  const { slug } = Route.useParams();

  const card = useQuery({
    queryKey: ["shared-card", slug],
    queryFn: () => getSharedCard({ data: { slug } }),
  });

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-brand-soft px-5 py-12">
      {card.isLoading ? (
        <Skeleton className="h-72 w-full max-w-md rounded-3xl" />
      ) : !card.data ? (
        <div className="text-center">
          <h1 className="font-display text-2xl font-semibold">Cartão não encontrado</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            O link pode estar incorreto ou o cartão foi removido.
          </p>
          <Button asChild className="mt-6 bg-brand-gradient text-white hover:opacity-90">
            <Link to="/">Conhecer o Lembre-me</Link>
          </Button>
        </div>
      ) : (
        <>
          <article className="w-full max-w-md">
            <CardPreview
              title={card.data.title}
              message={card.data.message}
              theme={card.data.theme}
              customColor={card.data.custom_color}
              frameId={card.data.frame_id}
              photos={card.data.photos}
              photoLayout={card.data.photo_layout}
              decorations={card.data.decorative_elements}
              className="min-h-72 rounded-3xl border border-white/15 p-8 shadow-2xl"
              titleClassName="text-3xl"
              messageClassName="mt-5 text-base leading-relaxed"
            />
          </article>
          <Link
            to="/"
            className="mt-8 flex items-center gap-2 text-sm font-semibold text-muted-foreground"
          >
            <Heart className="size-4 text-primary" aria-hidden />
            Feito com Lembre-me
          </Link>
        </>
      )}
    </main>
  );
}
