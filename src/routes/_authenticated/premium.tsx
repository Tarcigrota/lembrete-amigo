import { createFileRoute } from "@tanstack/react-router";
import { Check, Crown } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEntitlements } from "@/lib/entitlements";

export const Route = createFileRoute("/_authenticated/premium")({
  component: Premium,
  head: () => ({ meta: [
    { title: "Planos Free e Premium | Lembre-me" },
    { name: "description", content: "Compare os recursos dos planos Free e Premium do Lembre-me." },
    { property: "og:title", content: "Planos Free e Premium | Lembre-me" },
    { property: "og:description", content: "Compare os recursos dos planos Free e Premium do Lembre-me." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});

const PLANS = [
  {
    name: "Gratuito",
    price: "R$ 0",
    note: "para sempre",
    features: [
      "Até 10 pessoas cadastradas",
      "Datas e lembretes ilimitados",
      "Mensagens personalizadas",
      "Cartões com link para compartilhar",
    ],
    id: "free",
  },
  {
    name: "Premium",
    price: "R$ 14,90",
    note: "por mês",
    features: [
      "Pessoas ilimitadas",
      "Temas exclusivos de cartão",
      "Histórico completo de mensagens",
      "Sugestões de presente por perfil",
      "Suporte prioritário",
    ],
    id: "premium",
  },
];

function Premium() {
  const entitlements = useEntitlements();
  const currentPlan = entitlements.data?.plan ?? "free";

  return (
    <AppShell title="Premium" subtitle="Mais recursos para cuidar dos seus momentos">
      <div className="space-y-8">
        <div className="rounded-3xl bg-brand-gradient px-6 py-8 text-white shadow-xl shadow-primary/15">
          <span className="flex size-11 items-center justify-center rounded-xl bg-white/15">
            <Crown className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold">
            Mais memória para o que importa
          </h2>
          <p className="mt-2 max-w-lg text-sm opacity-95">
            O Premium libera pessoas ilimitadas, temas exclusivos de cartão e sugestões de presente
            feitas a partir do perfil de cada pessoa.
          </p>
        </div>

        <ul className="grid gap-5 md:grid-cols-2">
          {PLANS.map((plan) => (
            <li key={plan.name}>
              <Card className="h-full border-border/80 shadow-sm">
                <CardContent className="flex h-full flex-col p-6">
                  <p className="font-display text-xl font-bold">{plan.name}</p>
                  <p className="mt-2">
                    <span className="font-display text-3xl font-bold">{plan.price}</span>{" "}
                    <span className="text-sm text-muted-foreground">{plan.note}</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 pt-2">
                    {plan.id === currentPlan ? (
                      <Button variant="secondary" disabled className="w-full">
                        Seu plano atual
                      </Button>
                    ) : (
                      <Button
                        className="w-full bg-brand-gradient text-white hover:opacity-90"
                        onClick={() =>
                          toast.info("Em breve! Os pagamentos ainda não estão disponíveis.")
                        }
                      >
                        Quero o Premium
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>

        <p className="text-xs text-muted-foreground">
          Esta é uma prévia visual do Premium. Nenhuma cobrança é feita e nenhum pagamento está
          ativo no momento.
        </p>
      </div>
    </AppShell>
  );
}
