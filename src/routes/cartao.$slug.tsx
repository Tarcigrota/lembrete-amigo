import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cardThemeClass } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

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
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cards")
        .select("title, message, theme")
        .eq("share_slug", slug)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },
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
          <article
            className={cn(
              "w-full max-w-md rounded-3xl border border-white/15 p-8 text-white shadow-2xl",
              cardThemeClass(card.data.theme),
            )}
          >
            <h1 className="font-display text-3xl font-semibold">{card.data.title}</h1>
            <p className="mt-5 text-base leading-relaxed whitespace-pre-line">
              {card.data.message}
            </p>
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
