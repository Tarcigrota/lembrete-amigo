import { createFileRoute } from "@tanstack/react-router";
import { Check, Crown } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/premium")({
  component: Premium,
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
    current: true,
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
    current: false,
  },
];

function Premium() {
  return (
    <AppShell title="Premium" subtitle="Mais espaço e mais carinho nos detalhes">
      <div className="space-y-8">
        <div className="rounded-3xl bg-brand-gradient px-6 py-8 text-white">
          <Crown className="size-8" aria-hidden />
          <h2 className="mt-3 font-display text-2xl font-semibold">
            Cuide de todo mundo que importa
          </h2>
          <p className="mt-2 max-w-lg text-sm opacity-95">
            O Premium libera pessoas ilimitadas, temas exclusivos de cartão e sugestões de presente
            feitas a partir do perfil de cada pessoa.
          </p>
        </div>

        <ul className="grid gap-5 md:grid-cols-2">
          {PLANS.map((plan) => (
            <li key={plan.name}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col p-6">
                  <p className="font-display text-xl font-semibold">{plan.name}</p>
                  <p className="mt-2">
                    <span className="font-display text-3xl font-semibold">{plan.price}</span>{" "}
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
                    {plan.current ? (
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
